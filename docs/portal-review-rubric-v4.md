# Portal review rubric v4

Use for cycles 41–50, not to rescore earlier cycles. The bridge is frozen `b3f0d9e` from the [cycle 40 v3 close](portal-review-rubric-v3.md#cycle-40-frozen-outcome-b3f0d9e). [v3](portal-review-rubric-v3.md) still defines the six core journeys, rating axes, fixed views, and evidence protocol except for the clarifications below. Review criteria at cycle 50 after closing under v4. Do not start cycle 51.

## Checkpoint decisions

| Decision | Why |
| --- | --- |
| **Keep** all six journeys, Nielsen and quality ratings, the ≤10% process-to-usable threshold, and independent release gates | A 6/6 reference sample and 33/40 diagnose different things. Neither substitutes for repeatable safety, compatibility, AT or CI evidence. |
| **Revise** the Settings and recovery matrices | Test clean Repair, Repair with an unsaved draft, opportunistic repair during Apply, scoped destructive removal, and writes after drift separately. Compare actual payload to declared scope and distinguish disclosed, surprising intent from unexplained writes. Measure search entry into a result separately from returning from a missing source. |
| **Add** timing and interaction-state rows | Report browser navigation to the same ready marker separately from process startup, with fixed and dense rows. Add explicit settled, natural-pending and held-pending trusted discard; record stale/repeat, clean reopen, browse-caret/early key bursts and whether speech was queued by a live region or by focus/caret. Add the last beyond-cap model and a latest-run terminal tail that is not the root cause as stress probes. |
| **Combine** adjacent focus evidence under the same landing, preserving raw measures | Report DOM/AX target, inset hits, complete focus outline, control label visibility, and any clipped panel border separately. Do not count decorative border clipping as a focus obstruction or pool probe repeats with independent cells. |
| **Retire** a single aggregate timing or speech figure as shorthand for readiness | A faster process can hide slower browser render; DOM and AX can hide silent speech. Keep actual old measurements, report all components, and mark unverified rows rather than assuming a pass. |

## Comparable readings from the bridge

| v4 field on `b3f0d9e` | Cycle 40 evidence (scored only under v3) |
| --- | --- |
| Workflows and diagnostics | Fixed 6/6; Nielsen 33/40; visual 4/4/3/3; technical 4/4.5/3.5. Native recovery heading stayed fully painted and top notice border returned 0/2 → 2/2. Clear 35/35 and widen 42/42 in the paired sample. |
| Settings scope | 16/16 stale-target confirmations rejected without writes in the scoped sample. Clean/dirty Repair both reach the same registered target; dirty Repair includes the explicitly previewed draft despite ambiguous entry copy. |
| Real AT | Exactly once: matched discard 7/20 → 20/20, stale recovery 26/26, held progress 48/48. Two unmatched early browse-caret overlaps are stress evidence, not an additional paired denominator. Search failures held; successful-count speech remains variable. |
| Startup vs browser navigation | Process-to-usable vs v0.8.0: Today +7.7% fixed, +5.6% dense; browser navigation-to-same-marker +14.1%, +10.35%. Guide text −2.4% process. Six alternating pairs each; no claim that a Settings diff caused the timing differences. |
| Requested Guide work | 0/6 eager Mermaid requests. Candidate opt-in 979,846 B, median 310.6/266.2 ms to visible flowchart/sequence, with median 115/80 ms long tasks. No matched opt-in in v0.8.0. |

## Cycle 41 outcome (`3fd70d8`)

- Compared with `b3f0d9e`, explicit Repair draft disclosure **0/12 → 12/12** and labeled latest-run failed step versus last output **0/6 → 6/6**. Declared Repair payload matched **36/36** and History diagnosis held **18/18** on each pin, without pre-confirmation or replay writes. Separate in-form drift exposed a shared defect: editing after Repair preview did not invalidate the old, previously accurate plan.
- Vs v0.8.0, Today fixed over 12 alternating pairs was **+11.8%** process / **+16.0%** navigation; dense was **+4.5% / +8.2%**. Fixed exceeds the existing process threshold in the combined sample, so the gate is not established. Trace found synchronous layout under route focus after insertion, present on the v4 bridge too; wall time is not equivalent to layout CPU. Guide still transferred **979,846 B** on opt-in under 4× renderer throttle; no threshold adopted. Full suite: 1,363 Node passed; 1,109 Python run, two skipped. No new global ratings or platform promotion.

## Cycle 42 outcome (`cdb1bbe`)

- Repair draft invalidation **0/36 → 36/36**, including **12/12** held real responses; old-confirmation submit blocked in the independent probes. New preview scope matched **300/300** paths, with no writes in **522** pre-confirmation checkpoints per pin. The stale-state and no-edit anchors held **18/18** each.
- Vs v0.8.0, six quiet alternating pairs per shape measured Today fixed **+8.45%** process / **+18.42%** navigation and dense **+5.40% / +7.52%**. This process block passed but does not erase cycle 41's fixed miss. In two disposable prototypes, removing immediate route focus moved the same layout into the first-frame overflow check, without consistent benefit at the usable marker. Do not adopt either. The trusted-key probe reproduced a separate Skip link hash collision on unmodified and prototype builds.
- Full suite: 1,365 Node passed; 1,109 Python run, two skipped. No new global or platform ratings.

## Cycle 43 outcome (`cb63c6d`)

- Settled Skip preserved route/history and reached a usable action **0/56 → 56/56** in Chrome and Firefox; alias ingress **32/32** and menu restore **5/5** held. A held `boot.js` still caused a hash collision **21/21** on each pin. Holding only dictionaries let the candidate preserve route/history **21/21**, but the exact task's initial render took focus back in **3/3** task cells.
- Reject the Today containment prototype: 326 → 236 dirty layout objects did not consistently shorten elapsed time from response to usable action; the short dense desktop lost six links from the initial Chromium accessibility tree and rendered them after scrolling. Keep route focus and overflow semantics; retest final startup rather than tuning this path without a traceable user benefit.
- Full suite: 1,366 Node passed; 1,109 Python run, two skipped. No updated global ratings or final platform promotion.

## Cycle 44 outcome (`4762cd1`)

- Early Skip on canonical routes: before its handler it stayed hidden **42/42**; with boot held after the handler, complete route/history/focus/action **0/42 → 42/42**. With dictionaries held, next usable action **36/42 → 42/42**. Settled Skip held **63/63**. Unknown query stripping preserved canonical route/history **6/6**, but still stole task focus **6/6** after an early Skip; normal task ingress without Skip held.
- Matched v0.8.0 installation/upgrade preserved **20/20** legacy route outcomes, selected preferences, theme, projects and Engram records. Both pins reported the same Codex hook status mismatch and dropped the same legacy MCP alias runtime query; neither was a candidate regression. Defensive **174** focused tests passed. Local portable: 70 Node, 45 Python run, two skipped. The full candidate suite: 1,367 Node, 1,109 Python run, two skipped.
- Read-only GitHub preflight confirmed no hosted candidate jobs; metadata and upgrade/release notes still need staging. No push, tag or publication.

## Cycle 45 outcome (`783ffe0`)

- In six matched Chrome/Firefox cells, early Skip retained main focus and a usable next action after task URL normalization **0/6 → 6/6**. All **54/54** canonicalizations each pin rewrote in place; no-Skip, intentional move-away, and distinct navigation held. No natural timing or real AT claims from that sample.
- Both pins reproduced **106/107** Codex checks: status compared against fresh hook defaults, though installed hooks matched stored opt-outs. Actual unflagged manual and SessionStart sync then re-enabled telemetry/privacy/check hooks. A scratch-only fix passed and preserved genuine drift repair. Separately, the v0.8.0 upgrader applies Claude hook flags to both runtimes; differing per-runtime opt-outs were lost in a disposable upgrade. No status exit-code change or release promotion.
- Full suite: 1,368 Node passed; 1,109 Python run, two skipped.

## Cycle 46 outcome (`d0239b5`)

- Real dual-runtime Settings and MCP sync: exact installed Codex opt-outs survived **0/3 → 3/3**; MCP mirroring held **3/3**. Off-state status **75/76 → 75/75**. Real removed hook was detected and repaired with the foreign hook preserved; all **8/8** candidate switch combinations worked. Explicit re-enable, Undo and fresh standalone defaults held. SessionStart dispatch was synthetic, not a native session.
- Verified split-runtime install and rollback in both asymmetric orientations using a local scratch origin; old combined upgrade still replays Claude's flags/persona. Inspect individual runtime status and hooks, not a combined exit code. Full suite: 1,369 Node passed; 1,109 Python run, two skipped. No final hosted platform evidence.

## Cycle 47 outcome (`2cb0c25`)

- Candidate `version` reports **0.8.1**. Disposable origin with both tags: regular upgrade and rollback preserved the tested same choices, and scoped installs preserved different choices, Codex-only state, configured paths and portal data. The docs audit found that a present Codex home can select an unintended Codex install, tag-created branches need an upstream for later combined upgrade, and the 0.8.0 rollback caveat applies even to shared opt-outs. No actual GitHub tag was created by either audit.
- Dense-session stress: exact rank-143 model reachable **0/4**, rank-100 control **4/4**, page append focus **32/32**; the API exposes 100 of 143. Document it as a bounded-list limitation, not a failure of the fixed paging journey. No new ratings.
- Full candidate suite: 1,369 Node passed; 1,109 Python run, two skipped. No hosted artifacts for this pin.

## Cycle 48 outcome (`9aa2dd8`)

- The scoped upgrade succeeded with an untouched empty Codex directory, Codex-only, both split orientations and the original upstream. Combined upgrade can select an unintended runtime and can advance the original branch, so preview-branch instructions now link to scoped installs and rollback names the saved **commit**. Both legacy sync paths flipped Codex opt-outs after rollback as warned.
- Quiet alternating cold comparisons vs v0.8.0 passed the all-runs process threshold: fixed **+3.73%** first order, **+8.49%** reversed, **+5.39%** pooled; dense **+9.22%**. Dense excluding the full first pair was **+11.93%**. Navigation **+10.64%** pooled fixed and **+10.89%** dense remain separate diagnostics. Contended preliminary blocks were excluded under the predeclared quiet criteria; this is not final or field timing.
- Full local suite: 1,369 Node passed; 1,109 Python run, two skipped. Exact-pin [hosted CI](https://github.com/Negraldi/amauta/actions/runs/46532435531) passed Ubuntu, macOS and Windows portable. Do not transfer that verdict to a later SHA. No tag or release.

## Validating the final candidate

- Maintain the existing process startup threshold; a browser-navigation median over +10% flags an investigation, not a retroactive gate failure. Use at least five alternating cold pairs, record host load and variation, and compare each fixture separately. Preserve independent Guide transfer, latency and long-task rows; do not set a new opt-in pass threshold without repeatable constrained-CPU evidence.
- Closed-dialog search replies must stay silent and not replace hidden content. For stale Settings and discard, record exact once-only reason/remedy or invalidation text and the next focus/retry. For progress, use short pairs (no late announcement) and held pairs (one pending announcement); track unpaired stress separately. Positive controls and queue evidence are required to claim an AT behavior; no blanket conformance claim.
- Keep write-scope, backward compatibility, no known serious accessibility barrier, and loopback/Host/Origin/token defenses as gates. Record the exact commit for full local tests, Linux and macOS CI and the portable Windows job. Linux-only portable results, synthetic npm and report-only smoke tests are not substitutes. Separate expected backup/audit state from payload. Do not exercise user runtime directories.
- At cycle 50, close under v4 and take a last criteria checkpoint. If the exact candidate passes release checks, publish `v0.8.1` on GitHub with limitations and upgrade notes; otherwise record precisely what prevented publication without extending the cycle series.
