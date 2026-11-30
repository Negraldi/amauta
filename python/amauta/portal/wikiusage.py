"""Wiki pages for skills, tools, MCP servers and sessions, built from the usage tables (and, for skills, the installed SKILL.md)."""
from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone

from .. import extensions
from . import sessname, sesswhere, wikisess, wikisesstools
from .sessfacts import MAIN_MODEL
from .api import NotFound, columns, has_table
from .wikibase import LINK_CAP, _blank, _item, _live, _meta, _ref, strip_title_h1

USAGE_COLUMN = {"skill": "c.skill", "tool": "c.tool", "mcp": "c.mcp_server"}
SKILL_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$")
SKILL_BYTES = 100_000
FRONT_KEYS = 12
FRONT_VALUE = 300
DAYS = 30
RUNTIME_NAMES = {"claude": "Claude Code", "codex": "Codex"}
SESSION_REFS = 100  # sessions listed under "Linked from"; the page carries backlinks_more, how many were left out
CODEX_NOTE = "No tool calls were found in this Codex session."
SHORT_ID = 8  # the session tables show the first 8 characters of an id


# ---- session labels -----------------------------------------------------------------------------------------------
def calls(n) -> str:
    """A call count in words: one call is singular (the client translates both forms through the server catalog)."""
    return "1 call" if n == 1 else f"{n} calls"


def session_label(conn, portal, session_id):
    r = conn.execute(f"SELECT count(*) n, max(u.project) project, {MAIN_MODEL} model, min(u.ts) first_ts FROM usage_messages u WHERE u.session_id = ?", (session_id,)).fetchone()
    return wikisess.label(portal, session_id, r["project"], r["model"], r["n"], r["first_ts"])


def session_title(portal, session_id):
    """The session's label, or None when the usage tables do not know it."""
    conn = portal._usage_conn()
    if conn is None:
        return None
    try:
        return session_label(conn, portal, session_id) if conn.execute("SELECT 1 FROM usage_messages WHERE session_id = ? LIMIT 1", (session_id,)).fetchone() else None
    finally:
        conn.close()


def _session_refs(conn, portal, where, args):
    rows = conn.execute(f"SELECT c.session_id, max(c.ts) last_ts FROM tool_calls c WHERE {where} GROUP BY c.session_id ORDER BY last_ts DESC LIMIT {SESSION_REFS}", args).fetchall()
    return [_ref("session", r["session_id"], session_label(conn, portal, r["session_id"])) for r in rows]


def add_sessions(conn, portal, pg, col, name):
    """Add the sessions that used `name` to the backlinks (once each); backlinks_more counts the sessions left out."""
    have = {(r["kind"], r["id"]) for r in pg["backlinks"]}
    refs = _session_refs(conn, portal, f"{col} = ?", (name,))
    pg["backlinks"] += [r for r in refs if (r["kind"], r["id"]) not in have]
    total = conn.execute(f"SELECT count(DISTINCT c.session_id) FROM tool_calls c WHERE {col} = ?", (name,)).fetchone()[0]
    pg["backlinks_more"] = max(0, total - len(refs))


# ---- installed SKILL.md -------------------------------------------------------------------------------------------
def parse_frontmatter(text):
    """({key: value}, body). Only a leading `---` block that is closed counts; values may be quoted or folded onto indented lines."""
    lines = text.split("\n")
    if not lines or lines[0].strip() != "---":
        return {}, text
    end = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end is None:
        return {}, text
    meta, key = {}, None
    for raw in lines[1:end]:
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", raw)
        if m and not raw.startswith((" ", "\t")):
            key, val = m.group(1), m.group(2).strip()
            meta[key] = "" if val in (">", "|", ">-", "|-") else val
        elif key and raw.strip():
            meta[key] = (meta[key] + " " + raw.strip()).strip()
    clean = {}
    for k, v in list(meta.items())[:FRONT_KEYS]:
        if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
            v = v[1:-1]
        if len(v) > FRONT_VALUE:  # cut at a word and said so with an ellipsis, never mid-word and silent
            v = v[:FRONT_VALUE - 1].rsplit(" ", 1)[0].rstrip(" ,;:") + "\u2026"
        clean[k] = v
    return clean, "\n".join(lines[end + 1:]).lstrip("\n")


# ---- usage numbers ------------------------------------------------------------------------------------------------
def _daily(conn, col, ident, last_ts):
    local = conn.execute("SELECT coalesce(date(?, 'localtime'), substr(?, 1, 10))", (last_ts, last_ts)).fetchone()[0]  # local day
    try:
        end = datetime.strptime((local or "")[:10], "%Y-%m-%d").date()
    except ValueError:
        end = datetime.now().date()
    days = [(end - timedelta(days=i)).isoformat() for i in range(DAYS - 1, -1, -1)]
    day = "coalesce(date(c.ts, 'localtime'), substr(c.ts, 1, 10))"
    counts = {r["day"]: r["n"] for r in conn.execute(
        f"SELECT {day} day, count(*) n FROM tool_calls c WHERE {col} = ? AND {day} BETWEEN ? AND ? GROUP BY day",
        (ident, days[0], days[-1]))}
    return [{"day": d, "value": counts.get(d, 0)} for d in days]


def _token_items(conn, col, ident):
    cw = "u.cache_write_5m + u.cache_write_1h"
    r = conn.execute(
        f"SELECT coalesce(sum(u.input),0) input, coalesce(sum(u.output),0) output, coalesce(sum(u.cache_read),0) cache_read, coalesce(sum({cw}),0) cache_write "
        f"FROM usage_messages u WHERE u.session_id IN (SELECT DISTINCT c.session_id FROM tool_calls c WHERE {col} = ?)", (ident,)).fetchone()
    return [_item("Input", r["input"]), _item("Output", r["output"]), _item("Cache read", r["cache_read"]), _item("Cache write", r["cache_write"]),
            _item("Whole-session totals, not caused by this entry")]


def _calling_output(conn, col, ident):
    return conn.execute(f"SELECT coalesce(sum(u.output), 0) FROM usage_messages u WHERE u.message_id IN (SELECT c.message_id FROM tool_calls c WHERE {col} = ?)", (ident,)).fetchone()[0]


BUILTIN_NOTE = "Built into Claude Code (no local file); description unavailable locally."


def _skill_summary(entry):
    """"What it does": description, trigger, source and path of the skill file; built-ins have no file and say so."""
    from . import wikiharness, wikiskills
    if entry is None:
        return {"description": None, "trigger": None, "source": "Built into Claude Code", "path": None, "builtin": True, "note": BUILTIN_NOTE}
    out = {"description": entry["description"], "trigger": entry["trigger"], "source": wikiskills.label(entry), "path": entry["path"], "builtin": False, "note": None}
    if entry.get("disabled"):
        out["disabled"], out["status"] = True, wikiharness.PLUGIN_DISABLED
    return out


# ---- skill / tool / mcp page --------------------------------------------------------------------------------------
def usage_page(kind):
    col = USAGE_COLUMN[kind]

    def build(portal, ident, q):
        from . import wikiskills  # lazy: wikiskills imports this module for parse_frontmatter
        skill = wikiskills.read(portal, ident) if kind == "skill" else None
        conn = portal._usage_conn()
        try:
            t = conn.execute(f"SELECT count(*) n, count(DISTINCT c.session_id) sessions, min(c.ts) first_ts, max(c.ts) last_ts FROM tool_calls c WHERE {col} = ?", (ident,)).fetchone() if conn is not None else None
            used = bool(t and t["n"])
            if not used and skill is None:
                raise NotFound()
            pg = _blank(kind, ident, ident)
            entry, front, body, truncated = skill if skill else (None, {}, None, False)
            if kind == "skill":
                pg["summary"] = _skill_summary(entry)
            front = {k: v for k, v in front.items() if k not in ("name", "description")}  # the summary block already shows both
            pg["meta"] = _meta(*([("Source", wikiskills.label(entry) if entry else "Built into Claude Code")] if kind == "skill" else []), ("Calls", t["n"] if used else 0), ("Sessions", t["sessions"] if used else 0),
                               ("First used", t["first_ts"] if used else None), ("Last used", t["last_ts"] if used else None),
                               ("Output tokens of the calling messages", _calling_output(conn, col, ident) if used else None), *front.items(), ("Truncated", "yes" if truncated else None))
            if skill:
                pg["body_md"] = strip_title_h1(body, entry["name"])
            if used:
                pg["usage"] = {"daily": _daily(conn, col, ident, t["last_ts"]), "days": DAYS}
                pg["backlinks"] = _session_refs(conn, portal, f"{col} = ?", (ident,))
                pg["backlinks_more"] = max(0, t["sessions"] - len(pg["backlinks"]))
                pg["sections"].append({"heading": "Tokens in the sessions that used it", "items": _token_items(conn, col, ident)})
            else:
                pg["usage"] = {"daily": [], "days": DAYS}
            if used and kind == "mcp":
                tools = conn.execute("SELECT c.tool name, count(*) n FROM tool_calls c WHERE c.mcp_server = ? GROUP BY c.tool ORDER BY n DESC, name LIMIT 100", (ident,)).fetchall()
                pg["links"] = [_ref("tool", r["name"]) for r in tools]
                pg["sections"].insert(0, {"heading": "Tools of this server", "items": [_item(r["name"], calls(r["n"]), "tool", r["name"]) for r in tools]})
            if used and kind == "tool":
                server = conn.execute("SELECT c.mcp_server FROM tool_calls c WHERE c.tool = ? AND c.mcp_server IS NOT NULL LIMIT 1", (ident,)).fetchone()
                if server:
                    pg["links"] = [_ref("mcp", server[0])]
            if kind == "skill":
                pg["impact"] = extensions.call("skill.impact", portal, ident)  # the skill_impact extra, when present
            return pg
        finally:
            if conn is not None:
                conn.close()
    return build


def usage_title(kind):
    col = USAGE_COLUMN[kind]

    def title(portal, ident):
        from . import wikiskills
        if kind == "skill" and wikiskills.find(portal, ident) is not None:
            return ident
        conn = portal._usage_conn()
        if conn is None:
            return None
        try:
            return ident if conn.execute(f"SELECT 1 FROM tool_calls c WHERE {col} = ? LIMIT 1", (ident,)).fetchone() else None
        finally:
            conn.close()
    return title


# ---- session page -------------------------------------------------------------------------------------------------
def session_memories(portal, session_id):
    """Memories saved during this session (the hooks use the same session id)."""
    source, conn = portal._memory_conn({})
    if conn is None:
        return []
    try:
        if not has_table(conn, "observations") or "session_id" not in columns(conn, "observations"):
            return []
        rows = conn.execute(f"SELECT o.id, o.title FROM observations o WHERE o.session_id = ? AND {_live(conn)} ORDER BY o.updated_at DESC LIMIT {LINK_CAP}", (session_id,)).fetchall()
        return [_ref("memory", r["id"], r["title"]) for r in rows]
    finally:
        conn.close()


def _full_session_id(conn, ident):
    """A short id as the session tables show it (its first 8+ characters) opens the one session it starts; else itself."""
    if len(ident) < SHORT_ID or conn.execute("SELECT 1 FROM usage_messages WHERE session_id = ? LIMIT 1", (ident,)).fetchone():
        return ident
    like = ident.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
    found = conn.execute("SELECT DISTINCT session_id FROM usage_messages WHERE session_id LIKE ? ESCAPE '\\' LIMIT 2", (like,)).fetchall()
    return found[0][0] if len(found) == 1 else ident


def session_page(portal, ident, q):
    conn = portal._usage_conn()
    if conn is None:
        raise NotFound()
    try:
        ident = _full_session_id(conn, ident)
        cw = "u.cache_write_5m + u.cache_write_1h"
        t = conn.execute(
            f"SELECT count(*) messages, max(u.project) project, min(u.ts) first_ts, max(u.ts) last_ts, {MAIN_MODEL} model, sum(u.input) input, sum(u.output) output, "
            f"sum(u.cache_read) cache_read, sum({cw}) cache_write FROM usage_messages u WHERE u.session_id = ?", (ident,)).fetchone()
        if not t["messages"]:
            raise NotFound()
        cwd = sesswhere.cwd(portal, ident)
        runtime = conn.execute(f"SELECT max({'u.runtime' if 'runtime' in columns(conn, 'usage_messages') else repr('claude')}) FROM usage_messages u WHERE u.session_id = ?", (ident,)).fetchone()[0]
        pg = _blank("session", ident, wikisess.label(portal, ident, t["project"], t["model"], t["messages"], t["first_ts"]))
        models = conn.execute(
            "SELECT coalesce(u.model, 'unknown') AS name, count(*) AS n, count(*) OVER () AS total "
            "FROM usage_messages u WHERE u.session_id = ? GROUP BY name ORDER BY n DESC, name LIMIT 100", (ident,)).fetchall()
        total = models[0]["total"] if models else 0
        pg["model_usage"] = {"total": total, "items": [{"name": r["name"], "messages": r["n"]} for r in models]}
        pg["models_omitted"] = max(0, total - 10)  # the legacy metadata row continues to carry only ten
        pg["meta"] = _meta(("Runtime", RUNTIME_NAMES.get(runtime, runtime)), ("Project", sessname.project_of(portal, cwd, t["project"])), ("Repository", getattr(sessname.repo_root(portal, cwd), "name", None)), ("Working directory", cwd),
                           ("Started", t["first_ts"]), ("Last activity", t["last_ts"]), ("Messages", t["messages"]), ("Models", ", ".join(f"{r['name']} ({r['n']})" for r in models[:10])),
                           ("Input tokens", t["input"]), ("Output tokens", t["output"]), ("Cache read tokens", t["cache_read"]), ("Cache write tokens", t["cache_write"]))
        known = {r.name for r in portal.repos()}  # the project value opens its page only when the portal has that project
        pg["meta"] = [{**m, "kind": "project"} if m["label"] == "Project" and m["value"] in known else m for m in pg["meta"]]
        pg["sections"] += wikisesstools.tool_sections(conn, ident)[0]  # the lists are the page's own sections: no second "Links" copy
        if runtime == "codex" and not any(s["heading"] == "Tools" for s in pg["sections"]):
            pg["sections"].append({"heading": "Tool calls", "items": [_item(CODEX_NOTE)]})
        saved = session_memories(portal, ident)
        if saved:
            pg["sections"].append({"heading": "Memories saved in this session", "items": [_item(r["title"], None, "memory", r["id"]) for r in saved]})
        return pg
    finally:
        conn.close()


def agent_ids(portal):
    """The ids of the agents that have a page (a usage row for such a subagent type links to it)."""
    from . import wikiharness
    return {e["id"] for e in wikiharness.index(portal).values() if e["kind"] == "agent"}
