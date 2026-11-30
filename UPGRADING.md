# Upgrading

## Across several versions

`amauta upgrade` moves the install in one step and prints the notes below for every version it crosses, oldest
first, read from the target. `amauta upgrade --dry-run` fetches from origin and previews managed changes without
applying them. It does not list every installer state or version update. Before selecting a tag or preview branch,
read the [runtime scope warning](#from-080-to-081). The same warning applies to `amauta upgrade --branch <name>`;
that command is not scoped to one runtime. Version 0.8.0 already supports both `--branch` and `--dry-run`.

To preview a branch with custom runtime scope, fetch it in the install checkout (`amauta status` prints its path):

```bash
git -C <amauta checkout> fetch origin <branch>:refs/remotes/origin/<branch>
git -C <amauta checkout> switch -c <unused-local-branch> --track origin/<branch>
```

Then use the scoped install previews and saved preferences below, even if the preview branch has no tag. If your installed
`upgrade` lacks `--branch` or `--dry-run`, use this manual path too. Record the original commit before switching.

## From 0.8.0 to 0.8.1

**Check each runtime's choices first.** If Claude Code and Codex use different personas or telemetry, privacy, or checks settings,
do **not** use the 0.8.0 `amauta upgrade`: it can apply Claude Code's choices to Codex. Use the separate installs below instead.
For Codex-only installs, or Claude Code-only installs with a Codex home directory present, use only the relevant command below.
The combined upgrader reads Claude Code's state and can select Codex just because its home directory exists. This applies to later
combined upgrades run from 0.8.1 too, unless the target's upgrade notes say otherwise.

For Claude Code-only installs with no Codex home, or dual installs with the same choices, first preview `amauta upgrade --to v0.8.1 --dry-run`,
then run `amauta upgrade --to v0.8.1`. Verify each installed runtime separately with `amauta status --runtime claude --json` or
`amauta status --runtime codex --json`. Check the reported items; the exit code of combined status or upgrade is not enough.

**Scoped install: run only the commands for the runtimes you want to update.**

1. Stop both runtimes and the portal. Back up the runtime homes, Claude config and amauta state; record the current clean checkout branch
   and commit, and any `origin/*` branch it tracks. Keep copies of the relevant `state.json` and `codex-state.json` to recover each
   runtime's original options.
2. If you use custom install locations, keep the same `AMAUTA_CLAUDE_HOME`, `AMAUTA_CLAUDE_JSON`, `AMAUTA_STATE_DIR`,
   `AMAUTA_CODEX_HOME` and `AMAUTA_CODEX_SKILLS_DIR` for both installs and later launches. In the install checkout, run
   `git fetch origin tag v0.8.1`, then `git switch -c amauta-v0.8.1 v0.8.1` (choose an unused branch name).
   A branch created from a tag has no upstream. If you later use the combined upgrade, set the appropriate upstream first with
   `git branch --set-upstream-to=<recorded-origin-branch>` (for example, `origin/main`). Keep using scoped installs if choices differ.
3. In that checkout run `node bin/amauta.js install --runtime claude --persona <saved-claude-persona>` and
   `node bin/amauta.js install --runtime codex --persona <saved-codex-persona>`. For **each** command, include `--no-telemetry`,
   `--no-privacy` and `--no-checks` only where that runtime's saved record says `false`. Run each command with `--dry-run` first,
   inspect the scope, then repeat without it. Leave existing state in place so installed modules and Python choices carry forward.
4. Check each installed runtime's status and hook commands before restarting. No portal data migration is required.

- Rollback: stop both runtimes and return to the **recorded pre-upgrade commit**. A combined upgrade can advance the old branch, so
  switching back to its name alone is not enough. Use `git switch --detach <recorded-commit>` in the install checkout if needed.
  With the same paths, preview and rerun the relevant scoped installs using the **original** choices. Check the hook commands before restarting:
  0.8.0 Codex status can report drift even when hooks are correctly disabled, including when both runtimes had the same opt-outs.
  Its manual sync or SessionStart after a source change can re-enable them. Keep sessions stopped if those choices must not change while
  rolled back. A rollback by tag may leave a detached HEAD; return to a tracking branch before later combined upgrades.
  The installer does not restore arbitrary files from the optional engine directory.

## From 0.7.0 to 0.8.0

Preview with `amauta upgrade --to v0.8.0 --dry-run`, then upgrade and run `amauta status`.

- The installed instruction blocks choose a workflow per request. Existing ODD tasks, notes and manifests need no migration.
- If a launcher command uses `--port 0`, omit the flag instead. Direct `amauta portal --port 0` still works.
- Sync preserves divergent personal skill copies. If a copy conflicts, compare its changes with the source before replacing it.
- Rollback: reinstall from the previously working branch or tag. Use `amauta version` and the install checkout to identify
  that revision before upgrading; a package version is not necessarily a published tag.

## From 0.6.0 to 0.7.0

```bash
amauta upgrade --to v0.7.0
```

- New: pipelines (`.amauta/pipelines.json`, `amauta pipeline ...`, the Pipelines tab under Projects) and sibling
  projects (Settings > Sibling projects). Nothing runs until you define a pipeline and run it.
- Run `amauta check trust` again in each project you trusted: trust now records the hash of `.amauta/pipelines.json`,
  and the portal runs a project's pipelines only while that file is the one you trusted (also after any change to it).
- Schedules are your operating system's: `amauta pipeline schedule-hint <id>` prints the entries to register once.
- Rollback: `amauta upgrade --to v0.6.0`.

## From 0.5.0 to 0.6.0

```bash
amauta upgrade --to v0.6.0
```

- New hooks: the privacy hook (UserPromptSubmit; PreToolUse on Read in Claude Code) and the checks (PostToolUse on
  edits in Claude Code; Stop in both runtimes). Codex asks you to trust the changed hook commands once.
- Turn them off with `amauta install --no-privacy` or `--no-checks`, or in the portal's Settings.
- Code-executing checkers (tsc, eslint, mypy, cargo) run only in projects you trust: `amauta check trust`.
- Memories saved from now on are guarded: secrets are refused and identifiers redacted. Existing memories are unchanged.
- Rollback: `amauta upgrade --to v0.5.0`.

## From 0.4.0 to 0.5.0

```bash
amauta upgrade --to v0.5.0
```

- Hook commands change form: one command per event, `node <amauta>/bin/amauta.js hook event <Event> --state-dir DIR
  --with handler,... [--runtime codex]`. Install replaces the old per-handler commands (`hook review-stop`,
  `env PYTHONPATH=... python3 -m amauta.telemetry hook`, the SDD shell guard) and keeps your own hooks.
- Codex asks you to trust the changed hook commands once, the first time it starts after the upgrade.
- `--python <interpreter>` (or `AMAUTA_PYTHON`) chooses the Python used by the hooks and the memory server; it must be
  3.11 or newer and is remembered. Without it nothing changes (`python3`).
- Portal: the sidebar has six pages (Home, Projects, Memory, Activity, Harness, Settings); the other pages are tabs
  of those (Activity: Usage, Sessions, Tools, MCP servers; Memory: Lint; Projects: ODD features, Graph; Harness:
  Skills, Components; Settings: Themes). Every old address keeps working; `#/activity` opens Usage. The top bar holds
  only search: the usage filters sit above the pages that use them, theme and language at the foot of the sidebar.
- Rollback: `amauta upgrade --to v0.4.0` writes the old hook commands back.

## From 0.3.1 to 0.4.0

```bash
amauta upgrade --to v0.4.0
```

- Codex is installed automatically when `~/.codex` exists; otherwise add it with `amauta install --runtime both` (or `--runtime codex`). `amauta status` shows both runtimes and what differs between them.
- Existing real copies in `~/.claude/skills` become links to the shared store `~/.amauta/skills`, unless you edited them: edited copies are kept and reported (`--force` replaces them).
- Import past Codex usage once: `python3 -P -m amauta.usage backfill --runtime all`.
- Codex asks you to trust the new hooks the first time it starts; amauta never writes that trust itself.
- The memory database is not migrated: 0.4.0 adds a `runtime` column to the usage tables through an idempotent step, and 0.3.1 ignores it.
- Rollback: `amauta upgrade --to v0.3.1`. The Codex files amauta wrote stay in place until you run `amauta uninstall --runtime codex` before rolling back.

## From 0.3.0 to 0.3.1

```bash
amauta upgrade --to v0.3.1
```

Nothing to migrate. Project paths outside your home directory (for example `/mnt/datos/...`) can now be added in Settings > Projects or in `~/.amauta/portal.json`; open the Harness wiki and press "Refresh descriptions" once to fill MCP servers with large tool lists such as rea. Rollback: `amauta upgrade --to v0.3.0`.

## From 0.2.0 to 0.3.0

```bash
amauta upgrade --dry-run          # current version, target tag and plan; changes nothing
amauta upgrade --to v0.3.0        # or plain `amauta upgrade` for the latest tag; add --yes to skip the confirmation
```

The command, its checks and the manual alternative are the same as in the 0.1.0 to 0.2.0 section below. Start a new Claude Code session afterwards (hooks, skills and MCP servers are read at session start); a portal that is already open keeps the old code until you close and reopen it.

### What changes on disk

- A new skill, `amauta-wiki-explain`, is installed with the harness. Nothing else is added to `~/.claude` that you did not already have.
- New optional files in the state directory (`~/.amauta` by default), created only when you use the feature: `portal.json` (project paths), `themes/*.json` (custom themes), `wiki/` (cached MCP tool descriptions, explanation requests and notes). The telemetry schema does not change.
- The desktop launcher does not need reinstalling: its entry runs `amauta portal launch`, which now also passes the repos listed in `portal.json`. Run `amauta portal install-launcher` only if you have never created it.

### Use the new features

- **Projects.** The portal finds projects from `--repo DIR`, from `~/.amauta/portal.json` and, while `auto_discover` is true (the default), from the git roots of your session working directories under `$HOME`. To list them yourself write `{"repos": ["/home/you/code/app"], "auto_discover": true}` (set `auto_discover` to false to use only the listed paths), or add and remove paths in Settings > Projects.
- **Themes.** Pick System, Light, Dark or a custom theme in the top bar. Create, edit, import and export themes at `#/themes`; they are stored as `~/.amauta/themes/<name>.json`, and you can also drop a valid file there by hand.
- **Language.** The language switch in the top bar changes the portal chrome between English and Spanish and remembers your choice; the default follows the browser language. Your own text is never translated.
- **Explanations.** On a component page, "Request explanation" queues a request; "Refresh descriptions" on an MCP server page asks that local server for its tool list. To write the explanations, tell Claude Code: "process the wiki explanation requests". The `amauta-wiki-explain` skill reads the queue (`python3 -P -m amauta.portal.wikiexplain list`), writes a note per component (`... write --kind K --id I --file note.md`) and the portal shows it; the lint flags a note when its component changes.

### Rolling back

```bash
amauta upgrade --to v0.2.0
```

Custom themes, `portal.json` and wiki notes stay in the state directory and are ignored by 0.2.0.

## From 0.1.0 to 0.2.0

Your install is a git clone. Updating means moving that clone to the new release and running `amauta install` again from it. Your sticky choices (persona, optional modules, review mode) are kept.

### The easy way

```bash
amauta upgrade --dry-run   # shows the current version, the target and the plan; changes nothing
amauta upgrade             # asks for confirmation (use --yes to skip it)
```

`amauta upgrade` refuses to run when the clone has uncommitted changes or is not on a branch that tracks `origin`, and tells you how to fix it. It then runs `git fetch --tags origin`, fast-forwards your branch to the latest `vX.Y.Z` tag (`git merge --ff-only`), runs `amauta install` and `amauta status` from the new checkout, and prints the rollback command. Pass `--claude-home`, `--claude-json` and `--state-dir` if you use non-default locations.

### The manual way

```bash
cd <your amauta clone>
git pull --ff-only
git fetch --tags
amauta install
amauta status
```

### Afterwards

Start a new Claude Code session: hooks, skills and MCP servers are read at session start.

### What changes on disk

- New skills `archify` and `impeccable` are installed only if you enable them (`amauta install --with-archify`, `--with-impeccable`); `--without-<module>` turns one off again.
- The portal gains a desktop launcher, created only when you run `amauta portal install-launcher`.
- The telemetry database in the state directory migrates to schema v7 on first use. The migration is additive (new columns and an index) and older versions ignore them; the next usage backfill refills outcome data from your transcripts.
- Settings written through the portal create installer backups; nothing else is touched without your action.

### Rolling back

```bash
amauta upgrade --to v0.1.0   # detaches the clone at the old tag, then reinstalls
```

This leaves the clone on a detached HEAD, and 0.1.0 has no `upgrade` command. To come back to your branch: `git -C <clone> checkout main && amauta install`.

You can also restore the files the installer changed from its backups: `amauta restore --backup <id>` (the backup id is printed by `install` and listed in the state directory).
