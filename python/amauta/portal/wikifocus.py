"""Today's first viewport (0.8.1): where to resume work and the ODD tasks that need attention. Read-only and bounded.

Resume lists the projects with the newest session activity (then the ones with open ODD tasks), newest first. Each names
its next open task (the first open checklist item of its most recently edited feature document) and its newest session.
Attention lists open ODD tasks marked blocked. Pipelines and harness health are judged on the page from the requests it
already makes, so this module never repeats them.
"""
from __future__ import annotations

from pathlib import Path

from . import projects, sessfacts, sessname, wiki, wikifeature, wikisess

RESUME = 3        # projects shown under "Resume work"
SCAN = 40         # feature documents read per project, newest first
BLOCKED = 5       # blocked tasks listed; the total is always counted
TEXT_LIMIT = 200_000


def _docs(repo):
    folder = Path(repo) / "odd" / "tasks"
    if not folder.is_dir():
        return []
    files = [f for f in folder.glob("*.md") if f.is_file() and not f.is_symlink()]
    return sorted(files, key=lambda f: f.stat().st_mtime, reverse=True)[:SCAN]


def _tasks(doc):
    try:
        return wikifeature.parse_tasks(doc.read_text(errors="replace")[:TEXT_LIMIT])
    except OSError:
        return []


def project_tasks(repo):
    """(next open task or None, [blocked tasks]) of one project; each task carries its feature id and name."""
    nxt, blocked = None, []
    for doc in _docs(repo):
        tasks = _tasks(doc)
        ref = {"feature": wiki.feature_id(Path(repo), doc), "feature_title": doc.stem}
        open_ = [{**t, "task": n} for n, t in enumerate(tasks, 1) if not t["done"]]
        if nxt is None and open_:
            ready = next((t for t in open_ if not t["blocked"]), open_[0])
            nxt = {**ref, "title": ready["title"], "task": ready["task"], "done": len(tasks) - len(open_),
                   "total": len(tasks), "blocked": ready["blocked"]}
        blocked += [{**ref, "title": t["title"], "task": t["task"]} for t in open_ if t["blocked"]]
    return nxt, blocked


def _session(portal, sid):
    """{id, title} of one session, titled like the feed (no date), or None when the usage tables cannot say."""
    conn = portal._usage_conn()
    if conn is None or not sid:
        return None
    try:
        r = conn.execute(f"SELECT max(u.project) project, {sessfacts.MAIN_MODEL} model, min(u.ts) first_ts, count(*) n "
                         "FROM usage_messages u WHERE u.session_id = ?", (sid,)).fetchone()
    finally:
        conn.close()
    if r is None or not r["n"]:
        return None
    return {"id": sid, "title": wikisess.label(portal, sid, r["project"], r["model"], r["n"], r["first_ts"], dated=False)}


def focus(portal):
    repos = projects.collect(portal)["repos"]
    by = sessname.sessions_by_project(portal)
    rows, blocked = [], []
    for repo in repos:
        nxt, stuck = project_tasks(repo)
        blocked += [{"project": repo.name, **b} for b in stuck]
        entry = by.get(repo.name, {})
        if entry.get("last") or nxt:
            rows.append({"project": repo.name, "last": entry.get("last"), "next": nxt, "session_id": (entry.get("ids") or [None])[0]})
    rows.sort(key=lambda r: (r["last"] is not None, r["last"] or ""), reverse=True)
    resume = [{**{k: v for k, v in r.items() if k != "session_id"}, "session": _session(portal, r["session_id"])} for r in rows[:RESUME]]
    return {"resume": resume, "resume_total": len(rows), "blocked": blocked[:BLOCKED], "blocked_total": len(blocked)}
