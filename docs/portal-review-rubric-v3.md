# Portal review rubric v3

**Use from cycle 31.** The frozen bridge candidate is `7a955d2`, evaluated under [rubric v2](portal-review-rubric-v2.md#cycle-30-outcome-7a955d2) before changing criteria. The next review follows cycle 40. Report old and new results side by side on this candidate where the cycle 30 evidence supports both. Do not convert old scores or infer a pass for unmeasured cells.

## What changed after cycle 30

| Decision | Why |
| --- | --- |
| **Keep** the six core journeys, original Nielsen and visual/technical diagnostics | Matched tasks revealed genuine improvement, while 6/6 on the fixed workflow and 33/40 told different stories. Keep 40/40 and 5/5 as diagnostic goals, not release overrides. |
| **Separate** fixed results from stress and gate results | The same frozen snapshot passed all six core journeys and still wrote 21 unpreviewed links with a registered custom target. Never merge counts from different samples. |
| **Combine** focus measurements in one landing record with three distinct fields | Store active element, visible/hittable geometry, and four-edge paint. A hidden outcome is not equivalent to a clipped outline edge on a hittable button. Count a defect once, and classify blocking vs. polish separately. |
| **Add** write-scope and search lifecycle matrices | Compare declared and actual targets and payloads through Preview, Apply and Undo, and measure search open speech, pending close, and clean reopen separately. A working interaction on one branch does not establish another branch. |
| **Split** cold startup, usable local task actions, and requested rendering metrics | Do not amortize Mermaid's opt-in download or main-thread cost into a startup average. Set a separate proposed opt-in budget only after repeatable constrained-CPU measurements. |
| **Retire** aggregate pass counts as conformance or promotion signals, and unpinned cross-cycle deltas | Preserve the actual scores and observed deltas, but use independently verifiable gate records to decide whether the candidate ships. |

## Evidence protocol

Pin SHA, engine/version, viewport including zoom/chrome, locale/theme, fixed fixture seed or script, exact start geometry and interaction, and denominators. Keep the same fixture and action on both refs. Version additions as stress probes; do not replace the anchor sample without showing both results. Run archived commits with explicit disposable HOME, Claude/Codex/config/skills/state and Engram, automatic loopback ports, and no real user writes. Publish reproducible recipe or artifact alongside each new gate claim whenever practical.

Keep the 390×844 and 1440×900 EN/light fixed views and native Chrome 200% at 320×500 CSS px for the zoom matrix. Record ES/dark and other engine/AT separately with actually tested conditions. Distinguish ordinary, dense and deliberately adversarial fixture shapes. Mark each case **Pass**, **Partial**, **Fail**, or **Not run**, with evidence and any remaining blocker.

| Core journey (unchanged) | Added or clarified probe |
| --- | --- |
| Resume or resolve work | Clear and dense Today fit both priorities and first actionable item at 390×844; native narrow long-title case separately. One named link opens the exact task and correct status, unobscured, in at most two actions. |
| Find a decision | Search and open provenance; when source is unavailable, diagnose/recover with visible focus. Test full and local-only search failures: once-only speech (with real AT positive controls), retained input focus, no closed-dialog mutation after held response, and clean reopen. |
| Explain scoped activity and costs | Reconcile estimate, priced coverage and scope; clearing runtime/project preserves date and lands visibly. Measure cost evidence first fold and dense model findability separately. |
| Diagnose a failed run | Direct alert reaches exact project and card, read-only replay finds the reason with the correct run caption, and scrolling cannot hide first/last output behind the caption. |
| Change a preference safely | Exercise default and custom registered targets, with and without an override at portal launch; fingerprint both roots and verify file/symlink manifests across stale preview, Apply and Undo. Identify expected bookkeeping separately. Check preview, safe choice, cancel, completion and following Tab in both directions. |
| Read dense and alternate views | Exact model rows, caps, and keyboard paging; diagrams initially have readable text and no eager Mermaid, open on a meaningful visible label from the fold, retain control and whole panning focus, and close accessibly. |

## Cycle 30 bridge readings

| v3 field on `7a955d2` | Observed result |
| --- | --- |
| Fixed sample and diagnostics | 6/6 core journeys. Nielsen 33/40 and four visual 4/4/3/3. Technical accessibility/responsive/performance 4.5/4.5/4. |
| Extended write scope | **Hold:** confirmed Apply created 21 links in an unpreviewed fallback directory when a registered custom skills target was omitted at launch; Undo left them. No write before confirmation. |
| Focus landing matrix | 52/52 sampled correct focus and hit geometry, 51/52 complete rings. At 390px Undo safe-choice bottom paint clipped; not classified as a hidden control. |
| Search lifecycle / AT | Chrome no late mutation 8/8; Orca full open failure speech once 4/4. Not blanket cross-engine/AT coverage. |
| Startup and opt-in | Today −24.1% fixed and −12.9% dense versus v0.8.0 with a common landmark checkpoint. Guide opt-in 979,846 B and median long tasks 117 ms flow, 82 ms sequence. |
| Platform | Local full, scoped and portable Linux checks passed. Final required macOS and Windows CI not established. |

## Cycle 31 outcome (`3721b73` vs `7a955d2`)

- The independent workflow sample exercised 18 disposable real-installer fixtures and eight Chrome Settings flows. Aligned default and custom targets passed; wrong-root residual links fell **21 → 0** in each of the two mismatched-launch configurations. Stale registered-target confirmations rejected without writes **0/4 → 4/4**, covering Apply and Undo. The separate technical sample was **0/2 → 2/2**; do not pool overlapping conditions.
- Settings focus/hit geometry held **28/28** on each ref. Complete outline paint improved **25/28 → 28/28**; three readings at 390 px shared one clipped confirmation row. Negative guards held **20/20**. Full suite: 1,359 Node passed; 1,108 Python run, two skipped. No fresh whole-portal scores or performance timings.
- **Release hold:** a pre-existing missing managed Codex link at the correct default target was silently recreated by both refs and remained after Undo. The candidate also showed that omission at the correct custom target. Correct target selection is not the same as complete write disclosure. Other workflows, wider native AT and final hosted CI were not rerun.

## Cycle 32 outcome (`8030541` vs `3721b73`)

- Matched missing-link browser fixtures: full path disclosure **0/8 → 8/8**; warning that repairs stay after Undo **0/8 → 8/8**. No preview writes or undeclared payload in the matched candidate repair cases. The expanded path was readable and the link stayed at the registered destination.
- Module disable exposed a different hold. Preview covered **22/177 → 46/177** removals and held **2/3** rewritten files; it omitted 131 shared-store deletions and the Codex config rewrite. Module enable covered all **180** unique payload changes in the candidate, but counted shared writes twice across runtime lists. Post-preview filesystem drift was accepted on both pins; registered-target staleness was still refused.
- New focus regression in the wrapped Codex summary at native 320 px / 200%: full paint **6/6 → 0/6**, with text and hit geometry still intact. Full suite: 1,359 Node passed; 1,108 Python run, two skipped. Neither review recalculated global scores or cleared final platform gates.

## Cycle 33 outcome (`78b55a2` vs `8030541`)

- Stable module write scope improved **4/28 → 28/28** complete plans in the browser workflow sample; config disclosure **10/20 → 20/20**. The independent technical sample recorded **8/16 → 16/16** payload coverage, and **0/16 → 16/16** per-runtime file/removal list parity. Grouped disable reached **177/177** removals and **3/3** rewritten files; grouped enable still covered **180/180** unique paths and stopped listing 131 paths twice.
- Whole native summary outline recovered **0/6 → 6/6**. Expanded localized summary hit/paint/motion checks held **32/32**. Missing-before-preview repair held **4/4**. Full suite: 1,359 Node passed, 1,109 Python run, two skipped. No new global ratings.
- **Release hold:** on both pins, **0/2** post-preview link-drift confirmations were refused in the workflow sample. The technical review also found stable-input cases outside the projected managed plans: personal-skill sync may retarget a removed managed link, ordinary personal links lack an exact destination in Preview, and disabling Impeccable deletes its engine directory without a removal notice. The engine case used an offline stub; real engine install and platform gates remain unverified.

## Cycle 34 outcome (`70c4d10` vs `78b55a2`)

- Changed-plan confirmations refused without observed writes **0/6 → 6/6** in the browser and **0/16 → 16/16** in the separate technical matrix. Tokens were consumed; browser exact-path retries completed **6/6**. Stable browser round trips held **12/12**, pre-existing repairs held **8/8**, and byte-only edits that did not change scope held **6/6** in the technical sample. No cross-process locking guarantee.
- Immediate busy feedback remained visible. Additional median confirmation latency was about 113–114 ms in the stable browser sample and 120–157 ms in technical requests. These are confirmation measurements, not startup costs. Full suite: 1,359 Node passed; 1,109 Python run, two skipped.
- New recovery gaps: alert top ring clipped **6/6** despite readable text and hittable controls; reverse Tab was fully visible **5/6** (hidden behind toolbar on native 320 px stale Apply). Standalone Repair retried with the wrong framing and could claim no changes for a Codex-only repair. The personal-skill and engine disclosure holds remain independent. No new global ratings, real AT check or final platform CI.

## Cycle 35 outcome (`7603339` vs `70c4d10`)

- In 35 browser flows per pin, full stale alert paint **0/6 → 6/6**, visible reverse focus **5/6 → 6/6**, and Repair retry mode **0/6 → 6/6**. Contradictory Codex-only no-op text **6/6 → 0/6**. Stable round trips held **12/12** and repairs with a pending preference held **8/8**. At native 320 px with a draft, the focused retry title remained generic while the Repair section title was offscreen.
- In 19 paired technical fixtures, the two foreign Archify retarget cases **0/2 → 2/2** clean; ordinary personal links were not synced by Settings. Standalone CLI sync held **2/2**. Whole-engine removal disclosure **0/2 → 2/2**; changes to the engine root's presence rejected without observed writes **0/4 → 4/4**; stale registered targets **2/2** both pins. A new child within a declared recursive deletion is within scope. Reinstall with offline npm did not restore an arbitrary deleted child. A separate synthetic SessionStart still synced personal links, outside Settings scope.
- Full suite: 1,360 Node passed; 1,109 Python run, two skipped. No new whole-portal ratings, live npm, native runtime, AT or hosted CI claims.

## Cycle 36 outcome (`7b10e45` vs `7603339`)

- Repair titles identify their own context **0/8 → 8/8**, with complete paint in the paired matrix. Engine-deletion/irrecoverability warning visible **0/8 → 8/8** at both preview and confirmation; safe and adjacent button hits/paint held **24/24**. Generic confirmation copy required vertical scroll in two native base cases and three candidate cases. Offline stub only; no claim about actual npm behavior.
- Candidate-only compact anchor: **5 Pass / 1 Partial**; Usage Clear preserved date and recalculated results, but focused `MAIN` in **3/3**. This is not a matched cycle-30 rerun. Private Firefox/Orca queued search failures once in **8/8** both pins across English and Spanish. Settings reason and remedy queued twice in **6/6** per pin; the real stale-plan reason remained English in **3/3** Spanish cases each. Positive result-count speech was variable; other AT were unrun.
- Full suite on candidate: 1,361 Node passed; 1,109 Python run, two skipped, one Spanish terminology failure. No new global ratings or platform promotion.

## Cycle 37 outcome (`6cfd31b` vs `7b10e45`)

- Usage Clear directly landed on its visible intended filter with complete paint and 9/9 hits **0/50 → 50/50**, holding date/hash and data. The next reverse Tab was hidden in 4/50 candidate cells; the same staged viewport reproduces on both pins, so the new path exposes an existing filter navigation gap. Engine warning and buttons held **12/12**; complete native first-fold confirmation text stayed **1/4**.
- **Release hold:** Firefox/Orca queued two stale reason/remedy copies on the baseline and **zero on the candidate in all 12 matched cases per pin**. Correct Spanish text and AX naming did not produce speech. Checking **12/14 → 0/14**; discard **2/2 → 0/2**. Retry stayed reachable, and search failures still queued once. Do not infer release readiness from geometry or the naming fix.
- Full suite: 1,362 Node passed; 1,109 Python run, two skipped. No hosted platform gates or new global ratings.

## Cycle 38 outcome (`ca60a39` vs `6cfd31b`)

- Usage Clear focus held **50/50**. Visible adjacent navigation improved **46/50 → 50/50**, including **0/4 → 4/4** with native Shift+Tab first. The native Project label remained behind the toolbar, and the closed Spanish option truncated even in independently staged label-visible runs. Widening the date still landed on `MAIN`. Whole first-fold engine confirmation copy improved **9/12 → 12/12** (native **1/4 → 4/4**); no real npm use.
- **Release hold:** zero to two complete stale announcements in **26/26** Firefox/Orca pairs, with none exactly once. The focused group expanded the notice text and the dedicated alert repeated it. Localized retry/focus held **26/26**. Progress and discard partially recovered; **17/24** natural progress messages queued after the outcome. Full and local-only search failure controls held **6/6 each**.
- Full suite: 1,362 Node passed; 1,109 Python run, two skipped. No fresh global ratings, other AT, very short viewport or final hosted CI results.

## Cycle 39 outcome (`3725a21` vs `ca60a39`)

- At native zoom, reverse-first navigation now keeps the Project field label visible in **4/4** previously clipped cells. Widening lands on the visible filter **60/60**, with no scope changes. Keyboard recovery passed **6/6** and engine confirmation readability held. The native recovery notice border was clipped in two candidate cases; heading, message and retry stayed visible.
- Firefox/Orca: exactly one localized stale reason and remedy **0/26 → 26/26** (two per baseline case); two repetitions focused the heading without speaking its separate title. Held progress queued once while pending **19/48 → 48/48**; no obsolete queued progress in the candidate natural sample. Search controls held. Keyboard discard acted correctly and kept focus but speech held **0/12** on the matched sample.
- Full suite: 1,363 Node passed; 1,109 Python run, two skipped. No new whole-portal ratings or platform CI promotion.

## Cycle 40 frozen outcome (`b3f0d9e`)

- Fixed browser sample **6/6**; Nielsen **33/40**, visual **4/4/3/3**, technical **4/4.5/3.5**. Clear **35/35** and widen **42/42** held, native notice top border **0/2 → 2/2**. The real installer rejected all **16/16** stale target confirmations in scope. No unexplained payload in those tested workflows.
- Private Firefox/Orca: matched discard **7/20 → 20/20**, stale error **26/26** and held progress **48/48** held. Two unmatched early browse-caret overlaps and variable search result-count speech are open stress evidence. No other AT claim.
- Process-to-usable vs v0.8.0: Today **+7.7% fixed / +5.6% dense** passed, while browser navigation was **+14.1% / +10.35%**. Guide text process **−2.4%**. Guide activation still transferred **979,846 B** and medians of **115/80 ms** long tasks. Existing threshold unchanged. Local full suite passed 1,363 Node and 1,109 Python run, two skipped; no hosted platform verdict.
- Cycle 40 is closed under v3. [Rubric v4](portal-review-rubric-v4.md) starts cycle 41 on the same frozen evidence; do not reinterpret these scores.

## Release gates (not ratings)

- Hold on impossible critical journeys, unintended writes/links (including confirmed changes outside the declared plan), stale target switches, known serious accessibility barriers, regressions in existing hashes/preferences, weakened loopback/Host/Origin/token controls, or failing required suites. Distinguish expected backup/audit metadata from unexplained residual writes; no real-runtime verification writes.
- Keep the ≤10% matched cold usable-render regression rule; use at least five alternating runs per fixed and dense fixture on the same browser/machine. Record common cross-version readiness and candidate-only actionable readiness separately. Report opt-in bytes, latency and long tasks (>50 ms) independently; do not claim an opt-in performance pass from a startup result.
- Publish actual scores, matched improvements/regressions, open blockers and unrun cells after every cycle. Final `npm test`, Linux/macOS full CI and portable Windows CI are required. WCAG 2.2 AA remains a goal; keyboard, native zoom, contrast, media preferences and real AT evidence do not by themselves imply blanket conformance.
