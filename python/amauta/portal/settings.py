"""Settings editor backend: a CLOSED list of harness options, changed only by running the installer.

Nothing here edits a file of the harness. Preview = `amauta install --dry-run --json`, apply = the same arguments for
real. Undo is NOT a snapshot restore (that could overwrite newer edits to ~/.claude.json or settings.json): it previews
and re-runs the same install with the previous values recorded in the log, with its own fresh backup. Values come from
fixed sets and reach the installer as argv entries (no shell, no path built from input). Every apply is appended to a
small log in the state dir, and only a logged apply can be undone.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import shutil
import subprocess
import threading
import time
from datetime import datetime, timezone
from pathlib import Path

from .. import oscompat
from .settingstargets import backup_id_of as _backup_id, plan_view as _plan_view, target_args

PERSONAS = ("gentleman", "neutral")
ONOFF = ("on", "off")
MODULES = ("sdd", "rea", "context7", "impeccable", "archify")
SWITCHES = ("review_mode", "telemetry", "privacy", "checks")  # on/off settings; privacy and checks since plan D14
SIMPLE = ("persona", *SWITCHES)
KEPT = (*SIMPLE, "modules")  # what a change records and an undo restores
TOP_KEYS = {*KEPT, "repair"}
TOKEN_TTL = 300.0  # seconds an apply token stays valid
MAX_PENDING = 8
MAX_PREVIEWS = 2  # dry runs allowed at the same time
BACKUP_ID = re.compile(r"^\d{8}T\d{6}Z(-\d{3})?$")
PREVIEW_TIMEOUT = 60
APPLY_TIMEOUT = 330  # impeccable's pinned npm engine can take minutes on a cold install
OUTPUT_CAP = 1_000_000
LOG_NAME = "portal-settings.log"
ENV_KEEP = ("PATH", "HOME", "LANG", "LC_ALL", "TMPDIR", "AMAUTA_CLAUDE_HOME", "AMAUTA_CLAUDE_JSON", "AMAUTA_STATE_DIR")
REPO_ROOT = Path(__file__).resolve().parents[3]


class SettingsError(Exception):
    def __init__(self, status: int, message: str, **extra):
        super().__init__(message)
        self.status, self.message, self.extra = status, message, extra

    def body(self):
        return {"error": self.message, **self.extra}


def _hash_file(path: Path) -> str:
    try:
        return hashlib.sha256(path.read_bytes()).hexdigest()
    except OSError:
        return "absent"


def _onoff(flag) -> str:
    return "on" if flag is True else "off"


def validate(body, current: dict) -> dict:
    """Closed schema: returns the full desired set (missing keys keep their current value) or raises SettingsError(400)."""
    if not isinstance(body, dict):
        raise SettingsError(400, "body must be a JSON object")
    unknown = sorted(set(body) - TOP_KEYS)
    if unknown:
        raise SettingsError(400, f"unknown setting: {unknown[0][:40]}")
    desired = {**{k: current[k] for k in SIMPLE}, "modules": dict(current["modules"])}
    if "persona" in body:
        if body["persona"] not in PERSONAS:
            raise SettingsError(400, "persona must be gentleman or neutral")
        desired["persona"] = body["persona"]
    for key in SWITCHES:
        if key in body:
            if body[key] not in ONOFF:
                raise SettingsError(400, f"{key} must be on or off")
            desired[key] = body[key]
    if "modules" in body:
        mods = body["modules"]
        if not isinstance(mods, dict):
            raise SettingsError(400, "modules must be an object")
        for name, value in mods.items():
            if name not in MODULES:
                raise SettingsError(400, f"unknown module: {str(name)[:40]}")
            if value not in ONOFF:
                raise SettingsError(400, f"module {name} must be on or off")
            desired["modules"][name] = value
    if "repair" in body and body["repair"] is not True and body["repair"] is not False:
        raise SettingsError(400, "repair must be true or false")
    desired["repair"] = body.get("repair") is True
    return desired


def _canonical(desired: dict) -> str:
    return json.dumps(desired, sort_keys=True, separators=(",", ":"))


def _plan_digest(view: dict) -> str:
    return hashlib.sha256(_canonical(view).encode()).hexdigest()


class Settings:
    def __init__(self, cfg, installer=None, clock=time.monotonic):
        self.cfg = cfg
        self._installer = installer  # argv prefix; default = node + this checkout's bin/amauta.js
        self._clock = clock
        self._tokens: dict[str, tuple[str, str, tuple[str, str], float]] = {}  # action, choices, fingerprints, expiry
        self._tokens_lock = threading.Lock()
        self._apply_lock = threading.Lock()
        self._preview_slots = threading.BoundedSemaphore(MAX_PREVIEWS)

    # ---- state ----------------------------------------------------------------------------
    @property
    def state_path(self) -> Path:
        return self.cfg.state_dir / "state.json"

    def _state(self):
        try:
            data = json.loads(self.state_path.read_text())
            return data if isinstance(data, dict) else None
        except (OSError, ValueError):
            return None

    def state_hash(self, targets=None) -> str:
        argv = self._targets() if targets is None else targets
        data = [_hash_file(self.state_path), _hash_file(self.cfg.state_dir / "codex-state.json"), argv]
        return hashlib.sha256(json.dumps(data).encode()).hexdigest()

    def current(self) -> dict:
        state = self._state()
        s = state or {}
        persona = s.get("persona") if s.get("persona") in PERSONAS else "gentleman"
        return {
            "persona": persona,
            "review_mode": "on" if s.get("rdd_mode") == "on" else "off",
            "telemetry": "off" if (state is not None and s.get("telemetry") is False) else "on",
            "privacy": "off" if s.get("privacy") is False else "on",
            "checks": "off" if s.get("checks") is False else "on",
            "modules": {m: _onoff(s.get(m)) for m in MODULES},
        }

    def describe(self) -> dict:
        eligible = self._undo_candidate()
        return {
            "installed": self._state() is not None,
            "current": self.current(),
            "allowed": {"persona": list(PERSONAS), **{k: list(ONOFF) for k in SWITCHES}, "modules": list(MODULES), "module_values": list(ONOFF)},
            "undo": {"available": eligible is not None, "backup": eligible["backup"] if eligible else None, "ts": eligible["ts"] if eligible else None},
        }

    # ---- installer ------------------------------------------------------------------------
    def _argv(self, desired: dict, *, dry_run: bool, targets=None) -> list:
        targets = self._targets() if targets is None else targets
        argv = [*self._installer_prefix(), "install", "--json", *targets, "--persona", desired["persona"], "--review-mode", desired["review_mode"]]
        if dry_run:
            argv.append("--dry-run")
        argv += [f"--no-{k}" for k in ("telemetry", "privacy", "checks") if desired[k] == "off"]
        for name in MODULES:
            argv.append(f"--with-{name}" if desired["modules"][name] == "on" else f"--without-{name}")
        return argv

    def _targets(self) -> list:
        return target_args(self.cfg, (self._state() or {}).get("claude_json"))

    def _backup_ids(self) -> set:
        try:
            return {n for n in os.listdir(self.cfg.state_dir / "backups") if BACKUP_ID.match(n)}
        except OSError:
            return set()

    def _run(self, argv: list, timeout: int) -> dict:
        env = oscompat.child_env(os.environ, ENV_KEEP)
        try:
            # Own session = own process group, so a timeout can take down npm and anything else the installer started.
            proc = subprocess.Popen(argv, shell=False, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, start_new_session=True)
        except OSError as err:
            raise SettingsError(503, f"the installer could not be started: {err.strerror or 'error'}") from None
        try:
            stdout, stderr = proc.communicate(timeout=timeout)
        except subprocess.TimeoutExpired:
            oscompat.kill_tree(proc)
            proc.communicate()
            raise SettingsError(504, f"the installer did not finish within {timeout} seconds") from None
        out = (stdout or "")[:OUTPUT_CAP]
        if proc.returncode != 0:
            tail = ((stderr or "") or out).strip().splitlines()[-3:]
            raise SettingsError(502, "the installer reported a problem", detail=" | ".join(tail)[:600])
        try:
            data = json.loads(out.strip().splitlines()[-1])
        except (ValueError, IndexError):
            raise SettingsError(502, "the installer printed something unexpected") from None
        if not isinstance(data, dict):
            raise SettingsError(502, "the installer printed something unexpected")
        return data

    # ---- preview ---------------------------------------------------------------------------
    def _issue(self, kind: str, desired: dict, extra: str, plan: dict, state_hash: str, changes: list) -> dict:
        token = secrets.token_urlsafe(32)
        view = _plan_view(plan)
        fingerprint = (state_hash, _plan_digest(view))
        with self._tokens_lock:
            now = self._clock()
            for t in [t for t, e in self._tokens.items() if e[3] <= now]:
                del self._tokens[t]
            while len(self._tokens) >= MAX_PENDING:
                del self._tokens[min(self._tokens, key=lambda t: self._tokens[t][3])]
            self._tokens[token] = (kind, _canonical(desired) + extra, fingerprint, now + TOKEN_TTL)
        return {
            "changes": changes,
            "repair": desired["repair"],
            "plan": view,
            "apply_token": token,
            "expires_in": int(TOKEN_TTL),
        }

    def _dry_run(self, desired: dict, targets=None) -> tuple[dict, str]:
        """Dry run behind a small semaphore (429 when saturated); the state is hashed before and after and must not move."""
        if not self._preview_slots.acquire(blocking=False):
            raise SettingsError(429, "too many previews are running, wait a moment and preview again")
        try:
            targets = self._targets() if targets is None else targets
            before = self.state_hash(targets)
            plan = self._run(self._argv(desired, dry_run=True, targets=targets), PREVIEW_TIMEOUT)
            if self.state_hash() != before:
                raise SettingsError(409, "settings changed while the preview was running, preview again")
            return plan, before
        finally:
            self._preview_slots.release()

    def _diff(self, current: dict, desired: dict) -> list:
        changes = [{"key": k, "from": current[k], "to": desired[k]} for k in SIMPLE if current[k] != desired[k]]
        return changes + [{"key": f"module:{m}", "from": current["modules"][m], "to": desired["modules"][m]} for m in MODULES if current["modules"][m] != desired["modules"][m]]

    def preview(self, body) -> dict:
        current = self.current()
        desired = validate(body, current)
        plan, state_hash = self._dry_run(desired)
        return self._issue("apply", desired, "", plan, state_hash, self._diff(current, desired))

    # ---- apply ----------------------------------------------------------------------------
    def _take_token(self, token, kind: str) -> tuple[dict, tuple[str, str], str]:
        if not isinstance(token, str) or not token:
            raise SettingsError(400, "apply_token is required")
        with self._tokens_lock:
            entry = self._tokens.pop(token, None)  # one use: popped before anything else can fail
        if entry is None or entry[3] <= self._clock():
            raise SettingsError(400, "the preview expired or was already used, preview again")
        if entry[0] != kind:
            raise SettingsError(400, "that token belongs to a different kind of change, preview again")
        canonical, _, extra = entry[1].partition("\n")
        return json.loads(canonical), entry[2], extra

    def _guarded_install(self, desired: dict, fingerprint: tuple[str, str], entry_base: dict, expect=None) -> dict:
        """Run the real install under the single-writer lock; used by apply and by undo."""
        if not self._apply_lock.acquire(blocking=False):
            raise SettingsError(409, "another change is being applied and this preview was used up, preview again in a moment")
        try:
            targets = self._targets()
            preview_hash, preview_plan = fingerprint
            if self.state_hash(targets) != preview_hash:
                raise SettingsError(409, "settings changed since the preview, preview again")
            if expect is not None:
                expect()
            plan, state_hash = self._dry_run(desired, targets)
            if (state_hash, _plan_digest(_plan_view(plan))) != (preview_hash, preview_plan):
                raise SettingsError(409, "the installer plan changed since the preview, preview again")
            before = self.current()
            known = self._backup_ids()
            try:
                result = self._run(self._argv(desired, dry_run=False, targets=targets), APPLY_TIMEOUT)
            except SettingsError as err:
                created = sorted(self._backup_ids() - known)
                if created:
                    # The installer got far enough to make a backup: keep it visible, it is not an undo target.
                    self._log({"action": "apply_failed", "ts": _now(), "status": "timeout" if err.status == 504 else "failed", "backup": created[-1], "of": entry_base.get("of"), "from": before,
                               "to": {k: desired[k] for k in KEPT}})
                    err.extra["backup"] = created[-1]
                raise
            codex = result.get("codex") if isinstance(result.get("codex"), dict) else None
            backup_id, codex_backup = _backup_id(result), _backup_id(codex)
            self._log({**entry_base, "ts": _now(), "changes": result.get("state_changes") or {}, "from": before, "to": {k: desired[k] for k in KEPT},
                       "backup": backup_id, **({"codex_backup": codex_backup} if codex else {}), "state_hash_after": self.state_hash()})
            out = {"ok": True, "backup": backup_id, "changed": bool(result.get("changed")), "files": result.get("files") or [], "removed": result.get("removed") or [],
                   "skipped": result.get("skipped") or [], "state_changes": result.get("state_changes") or {},
                   "undo_available": (backup_id or codex_backup) is not None}
            if isinstance(result.get("impeccable"), dict):
                out["impeccable"] = result["impeccable"]
            if codex:
                out["codex"] = {"changed": bool(codex.get("changed")), "files": codex.get("files") or [],
                                "removed": codex.get("removed") or [], "backup": codex_backup}
            return out
        finally:
            self._apply_lock.release()

    def apply(self, body) -> dict:
        if not isinstance(body, dict) or set(body) - {"apply_token", "confirm"}:
            raise SettingsError(400, "body must be {apply_token, confirm}")
        if body.get("confirm") is not True:
            raise SettingsError(400, "confirm must be true")
        desired, fingerprint, _ = self._take_token(body.get("apply_token"), "apply")
        desired = self._revalidate(desired)
        out = self._guarded_install(desired, fingerprint, {"action": "apply", "id": secrets.token_hex(6)})
        out["undo_available"] = out["undo_available"] and self._undo_candidate() is not None
        return out

    def _revalidate(self, desired: dict) -> dict:
        # The stored set was produced by `validate`; checking it again against the closed lists keeps apply independent of the preview code path.
        check = validate({k: desired[k] for k in KEPT} | {"repair": desired.get("repair") is True}, self.current())
        if _canonical(check) != _canonical(desired):
            raise SettingsError(400, "the stored preview is not valid, preview again")
        return check

    # ---- undo -----------------------------------------------------------------------------
    def _log_path(self) -> Path:
        return self.cfg.state_dir / LOG_NAME

    def _log(self, entry: dict) -> None:
        self.cfg.state_dir.mkdir(parents=True, exist_ok=True)
        with open(self._log_path(), "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False, separators=(",", ":")) + "\n")

    def _entries(self) -> list:
        try:
            lines = self._log_path().read_text(encoding="utf-8").splitlines()
        except OSError:
            return []
        out = []
        for line in lines:
            try:
                e = json.loads(line)
            except ValueError:
                continue
            if isinstance(e, dict):
                out.append(e)
        return out

    def _undo_candidate(self):
        """Newest portal apply that changed something and was not undone yet. Only logged applies are ever eligible."""
        undone = set()
        for e in reversed(self._entries()):
            if e.get("action") == "undo":
                undone.add(e.get("of"))
            elif e.get("action") == "apply" and e.get("id") and e["id"] not in undone:
                if isinstance(e.get("from"), dict) and isinstance(e.get("to"), dict) and e["from"] != e["to"]:
                    return e
                continue
        return None

    def _undo_target(self):
        entry = self._undo_candidate()
        if entry is None:
            raise SettingsError(409, "there is no portal change to undo")
        if self.current() != {k: entry["to"].get(k, "on" if k in ("privacy", "checks") else None) for k in KEPT}:
            raise SettingsError(409, "the settings changed after that apply (another install or edit), so undo was refused")
        prev = entry["from"]
        try:
            desired = validate({k: prev[k] for k in KEPT if k in prev}, self.current())
        except SettingsError:
            raise SettingsError(409, "the recorded previous settings are not valid, so undo was refused") from None
        return entry, desired

    def undo_preview(self, body) -> dict:
        if not isinstance(body, dict) or body:
            raise SettingsError(400, "body must be an empty object")
        entry, desired = self._undo_target()
        plan, state_hash = self._dry_run(desired)
        return self._issue("undo", desired, "\n" + entry["id"], plan, state_hash, self._diff(self.current(), desired))

    def undo(self, body) -> dict:
        if not isinstance(body, dict) or set(body) != {"apply_token", "confirm"}:
            raise SettingsError(400, "body must be {apply_token, confirm}")
        if body.get("confirm") is not True:
            raise SettingsError(400, "confirm must be true")
        desired, fingerprint, entry_id = self._take_token(body.get("apply_token"), "undo")
        desired = self._revalidate(desired)

        def still_the_same():
            entry, wanted = self._undo_target()
            if entry["id"] != entry_id or _canonical(wanted) != _canonical(desired):
                raise SettingsError(409, "the change to undo is no longer the same, preview again")

        out = self._guarded_install(desired, fingerprint, {"action": "undo", "id": secrets.token_hex(6), "of": entry_id}, expect=still_the_same)
        out["undo_available"] = False
        return out

    def _installer_prefix(self) -> list:
        if self._installer is not None:
            return list(self._installer)
        node = shutil.which("node")
        if node is None:
            raise SettingsError(503, "node was not found on PATH, so the installer cannot run")
        return [node, str(REPO_ROOT / "bin" / "amauta.js")]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")
