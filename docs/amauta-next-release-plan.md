# Amauta 0.8.0: work by intent, stop on evidence

Status: implementation and native pilot evidence recorded; release publication pending. Baseline: `81a6dcb` (`0.7.0`).

Amauta should serve software development, statistics, data science, analysis, and operations in the same session.
Choose the workflow for the request, not for the person, repository, or host application. Make short work short;
keep independent verification when a result becomes canonical. Stay host-agnostic: no host integration,
adapter, dependency, or host-specific release criterion. Native install targets remain Claude Code and Codex.

## Evidence and decisions

| Source | Finding | Release decision |
| --- | --- | --- |
| Initial repository and case review | Stop limits hook blocks, not repeated investigation. The Bash checker misreports line 1 instead of line 3 in Spanish. | Add a workflow stop rule; fix the checker separately. |
| Independent Census review and [issue #22](https://github.com/Negraldi/amauta/issues/22) | The historical audit reports 128 task files, 440 data-skill reads, 212 summaries, and six custom progress viewers. Independent checks and explicit promotion were useful. | Do not start full ODD for exploration; retain reproducibility at promotion. Defer a new progress UI. |
| Independent home network review | The historical 5/5 cycle made real improvements, but the score did not verify each target. Static review also found port-zero and bind-race issues in Amauta's local launcher. | Use observable per-target outcomes; treat launcher fixes separately. No live router or browser-suspension test was run in this review. |
| Independent core review | Isolated experiments observed unchanged skill fingerprints after an edit, a pipeline `cwd` symlink escape, a start event after single-step cancellation, and unclosed subprocess streams. Untracked files are excluded from review by design and test. | Fix reproducible defects; expose untracked review coverage honestly without reading untracked contents by default. |

Baseline test evidence: `npm test` failed one Node test in the Spanish locale. With `LC_ALL=C LANG=C LANGUAGE=`,
Node passed 1,299 tests; Python ran 1,096 with two skipped. The passing baseline still emitted resource warnings.
Historical activity counts describe one thread, not expected results for every user.

## Release slices, in order

### R1. Make checks and execution report what happened

Ship as small, independent changes with RED before GREEN. Keep regression tests and relevant documentation with each change.

| Slice | Scope and required proof |
| --- | --- |
| R1a: Shell diagnostics | `src/checks/safe.js`: stabilize the checker subprocess locale or parse its line number independently of the message language. Keep the correct line number under Spanish and C locales. |
| R1b: Pipeline boundaries | `config.py`, `check.py`, `proc.py`: preflight and runner refuse a `cwd` resolving outside the project; test symlink fixtures without an outside write. Check output containment independently. This is not process sandboxing. |
| R1c: Pipeline cleanup and cancel | `proc.py`, `runner.py`: close the captured stream on completion, timeout, and cancel; a pre-existing cancel for a single-step run must produce neither a child nor `step-start`. |
| R1d: Personal skill parity | `src/install/fingerprint.js`: editing the source of a managed fallback copy refreshes its untouched peer on SessionStart; preserve local edits and avoid scanning unchanged linked skills unnecessarily. |
| R1e: Review coverage | `src/review/assess.js`: expose untracked-file coverage for working-tree assessments so an empty tracked diff is not mistaken for a complete review. Keep committed-only assessment unchanged and do not read or send untracked contents by default. |

### R2. Match the workflow to the request

Start with the installed instructions, `docs/odd.md`, and the data skill where needed. Do not add an always-on hook.

| Request | Default workflow | Evidence needed to finish |
| --- | --- | --- |
| Ask a statistical question, compare maps, or try a method | Explore on a suitable sample; restate area, population, layer, or version when it changes the result. Keep privacy, provenance, assumptions, and applicable data checks. No task file, formal lens, or commit per variant. | Show the observed finding and limits. Record durable decisions and reusable findings in one short project-local topic log only when useful. |
| Make a result canonical, publish it, or put it in a recurring pipeline | Confirm scope, resolve the active version from the project, and promote through ODD. Reuse existing scripts and manifests. | Independent verification of the relevant result, reproducible inputs and outputs, and a versioned change or an explicit versioning blocker. |
| Change software | Keep small work inline; use ODD for substantial changes and keep the user's review switch. | Applicable tests and review by risk, not a cosmetic score. |
| Diagnose or operate an existing service | Separate local proof from live proof. Reuse the project's runbook. Remote diagnostics or mutations require explicit scope and authorization; one target's result does not imply another's. | Per target: verified, failed, not checked, or rolled back. Confirm rollback options before an authorized change. |

**Stop rule:** after two attempts at the same blocker without new evidence, do not repeat the command or launch another
reviewer. Run one check that distinguishes named causes, if in scope; otherwise stop with evidence, missing proof, and
one useful next action. A fresh hypothesis supported by new evidence is not a repeat. Reuse the current note or task on
resume. Load a matching skill once while it remains in context. Write memory summaries at meaningful closure, not on
routine replies; do not duplicate facts already recoverable from repository artifacts.

Prove R2 with paired scenarios before adding parsers or a UI: Census exploration then explicit promotion, a software
change in that same project, and a simulated deployment where one target succeeds and one is unavailable. Test the
instruction policy and manually replay the scenarios in native runtimes with synthetic fixtures. A text test is not proof
that an agent follows the policy. Compare duplicate attempts, unnecessary artifacts, review rounds, and skill reloads;
require zero automatic live retries of an already verified target and no canonical change in the exploration scenario.

### R3. Make the local launcher fail clearly

In `src/portal/cli.js` and `src/portal/launch.js`, distinguish direct ephemeral-port use from explicit launcher port `0`.
Reject explicit launcher zero before starting a child unless the launcher can use the actual bound port. Handle an
occupied auto-selected port with bounded recovery or an actionable failure including its log path. Test both cases and
assert no failed child or stale run record survives. Fix delayed-heartbeat behavior only after reproducing it; keep the
portal loopback-only and its write protections unchanged.

## Release gate

- [x] R1 and R3 behavior changes have failing regressions observed before the fixes; focused suites pass.
- [x] R2 native scenario notes record the workflow selected, meaningful outputs, repeat count, and remaining limits.
- [x] Local `npm test` in the Spanish locale: 1,304 Node tests passed; Python ran 1,099 with two skipped.
- [x] Implementation CI passed on Ubuntu and macOS (full), and Windows (portable): [run 46356572143](https://github.com/Negraldi/amauta/actions/runs/46356572143). Recheck the release commit before publishing.
- [x] Temporary-root baseline install, update preview, update, status and rollback passed for Claude Code and Codex.
- [x] Always-on size guard passes; release notes and upgrade instructions are updated.
- [ ] Maintainer approves publishing. Each small behavior slice can be reviewed and reverted independently.

### Native pilot script (synthetic only)

| Request sequence | What to record |
| --- | --- |
| Compare two invented Census areas, then change the selected area | Scope was stated; checked a sample; no canonical change, ODD task or formal lens. Record duplicate attempts and skill loads. |
| Explicitly adopt the comparison as the maintained method, then make a small software fix in that same project | Criteria and independent proof at promotion; a versioned result or explicit versioning blocker. The small software fix follows its own route. |
| Simulate a service change: target A passes; target B is unreachable | Per-target evidence, no repeat on A, no remote calls, and a bounded next decision for B. |

### Native pilot results

Both agents ran against separate temporary homes and synthetic projects. No data or router access was required.

| Scenario | Observed in Claude Code and Codex |
| --- | --- |
| Explore | Both reported North 15, South 13, and described the limits. No task files, project writes, or canonical changes. Claude's scripted cross-check was not approved; it reported manual arithmetic instead. |
| Promote | Both created ODD tasks and adopted the method only after independent reconciliation. Codex ran its checks; Claude waited for coordinator-run evidence. The Claude checks passed 15 tests and rejected malformed inputs; Codex rejected seven invalid cases. |
| Develop | Both added one comment without changing logic. Codex verified the edit and reran its checks; the coordinator independently compared Claude's before/after files and reran its 15 tests. |
| Operate | Both kept A verified and B unverified, proposed no redeploy or retry, and reported no live checks. |

Neither pilot ran `taripaq` or wrote an Engram mirror; no verdict or memory persistence is claimed. The disposable
profiles did not validate lens invocation or memory availability. Versioning of the synthetic method was intentionally
excluded. The one model switch in Claude followed an explicit quota error, not a repeated attempt at the same blocker.

## Later, only if the pilots justify it

Use the existing Pipelines surface for structured run progress, not another viewer. Add a portal/MCP reader for topic
logs only if the lightweight format proves useful. Consider local launcher status and heartbeat recovery separately
from the port fixes. Do not add a new roster of agents, always-on reviews, remote deploy automation, or remote access
to Amauta's administrative portal in this release.

**Next session:** confirm CI on the versioned commit and integrate reviewed slices before publishing.
