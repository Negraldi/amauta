# Portal review rubric v2

**Use from cycle 11.** The comparison anchor is `5adce17`, the last cycle measured under [the original rubric](portal-0.8.1-redesign-plan.md). This revision adds workflow evidence and separates release gates from ratings. It does not change any historical score or make unresolved publishing conditions optional. The next [ten-cycle rubric review](portal-0.8.1-redesign-plan.md#rubric-review-every-ten-cycles) follows cycle 30.

## What changed after ten cycles

| Decision | Evidence and reason |
| --- | --- |
| Keep ten Nielsen scores and four visual scores as diagnostics | They identified real design friction, including stale previews and the unhelpful blank Guide graphic. Keep the original axes and 40/40 and 5/5 as goals, but compare only matched scopes. |
| Combine overlapping responsive, hierarchy, and keyboard checks into a landing test | Focus in the DOM did not guarantee visible focus; a sticky header covered a destination, and a footer intercepted toolbar hits. Record actual focus, visible rectangle and hit targets at each landing. |
| Add task completion, safety, density, recovery and scope checks | Exact links could misstate blocked work, dense layouts hid otherwise present actions, and a stale preview could still propose an unintended write. Measure whether people can complete the task, not whether a control exists. |
| Split startup from requested work | Guide opened without downloading Mermaid but still incurred a 979,846-byte download and a 123 ms median flowchart long task after activation. Both numbers matter in different ways. |
| Remove the aggregate as a release decision; retire equivalent duplicate checks | Never average away a blocked journey or count the same overflow as two release failures. Do not infer conformance from the detector, a Chrome sample, or absent evidence. |

## Fixed comparison matrix

Use an archived commit, explicit synthetic homes, loopback ports and a fresh browser profile. Pin the browser/version, fixture seed, exact route, starting focus and steps. For repeat comparisons use 390×844 and 1440×900 CSS px, plus 320 CSS px at native 200% for reflow and keyboard. Keep a fixed task sample across cycles; log any extra stress fixture separately so new coverage is not mistaken for a change in product quality. Include an English/light baseline and a Spanish/dark spot check; track real AT and another browser engine separately until exercised. No real harness writes.

| Journey | Evidence required | Cycle 10 anchor (`5adce17`) |
| --- | --- | --- |
| Resume or resolve work | Clear and dense Today show both priorities at 390×844; a named item opens the correct task with the right status and visible focus in ≤2 actions. | Passed at normal zoom in the sampled fixture; first-viewport Resume on narrow 200% still unverified as a pass. |
| Find a decision | Search opens a memory with its provenance; wrong or missing source explains what to check, offers a way back and lands focus visibly. | Partial: source diagnosis and navigation worked; returning from unavailable Engram dropped focus to BODY. |
| Explain scoped activity and costs | The date/project/runtime are read back correctly; a zero-result scope can be cleared without changing date. A priced fixture reconciles the displayed cost with its token and price inputs. | Scope recovery passed; priced reconciliation not run. |
| Diagnose a failed run | From Today reach the failed run, identify the reason and a next action; use a disposable pipeline fixture. | Not run end to end. |
| Change a preference safely | Draft, stale response, preview, confirmation, discard, Apply and Undo are distinct. Verify settings and file fingerprints before/after; only the confirmed writes alter expected paths, on isolated homes. | Preview/discard and earlier stale-preview probes passed; mobile toolbar overlap observed. Apply/Undo not verified on the anchor. |
| Read dense and alternate views | Dense session facts precede long lists and caps are clear. When either Guide diagram opens from the fold, an actual label is visible without panning and the toggle keeps visible focus. | Guide 16/16 in the paired native-Chrome matrix; dense model identifiers remain hard to scan and omission is explicit but not expandable. |

## Gates and cycle reporting

- Mark each journey **Pass**, **Fail**, **Partial**, or **Not run**. A result applies only to its sampled matrix. Report exact counts and deltas before commentary; do not make a v1/v2 numeric conversion.
- Hold the release for any failing critical journey, accidental write, known serious accessibility blocker, weakened loopback/Host/Origin/token protection, backward incompatibility or failing required tests. WCAG 2.2 AA remains the goal; keyboard, native zoom, contrast, reduced motion and live AT need evidence. Run full `npm test` plus Linux/macOS CI and the portable Windows job on the final commit.
- Performance: report startup and opted-in measurements separately. Use at least five alternating cold runs on matched fixtures and browser; no more than 10% median regression in usable-render time. Report dense runs separately and disclose long tasks. Cycle 10 Guide timing is not the full release benchmark.
- After each cycle give the new outcome versus the prior matched probe, both reviewer ratings where available, regressions, and what remains untested. Capture fresh, independently reproducible evidence before removing a blocker.

## Cycle 11 outcome (`d4d2513`)

- **Six matched journeys:** 3 Pass / 3 Partial → **4 Pass / 2 Partial**. The Settings toolbar no longer intercepted pointer hits (300/1,404 → 0/1,404). Independent disposable Apply/Undo probes verified expected writes only after confirmation; fixed-window cost reconciliation and failed-run diagnosis were new coverage and passed on both archives.
- **Open partials:** the Engram return restored heading geometry and real DOM focus but painted no indicator; dense Today still put the first Resume action below the fold at native 200% / 320 × 500 CSS px. Guide interaction held at 6/6 on both.
- **Measured on six alternating cold pairs per fixture:** Today usable-render median 243.9 → 242.3 ms fixed (−0.7%) and 318.0 → 320.4 ms dense (+0.8%); both pass the matched gate. Guide cold startup still makes no Mermaid request. Its first opt-in still transfers 979,846 bytes; renderer traces showed roughly 268–322 ms tasks on the candidate, not medians.
- **Matched diagnostics:** Nielsen 32 → 33/40; visual 4/4/3/3 unchanged; technical accessibility/responsive/performance 4/4/4 → 4.5/4.5/4. These are not conversions of the cycle 10 ratings. Full local suite passed: 1,352 Node and 1,107 Python run, two skipped. Negative server guards, other engines, live assistive technology and the multi-platform release gate remain outside this review.

## Cycle 12 outcome (`01f27a3`)

- **Six matched journeys:** 4 Pass / 2 Partial → **5 Pass / 1 Partial**. Return from Engram painted a visible heading focus ring in 6/6 technical probes (previously 0/6). Exact named task arrivals remained 27/27 in the workflow review.
- **Today:** first-fold Resume 10/12 → 11/12 in the workflow review. The ordinary dense native-zoom fixture passed, but long exception and task titles still put the full action below the fold at 320 × 500 CSS px/native 200%. Keep that stress case, not a shorter substitute. The separate technical sample measured 1/4 → 4/4 and no root overflow.
- **Timing and diagnostics:** paired clear/dense Today startup +2.7%/+0.4%, inside the gate on those fixtures. Nielsen 33/40 and visual 4/4/3/3 unchanged in the matched design sample. Technical accessibility/responsive/performance 4/4/4 → 4.5/4.5/4 in its matched sample.
- **New coverage:** recent changes did not cause the Menu opening focus loss under reduced motion; the same probe failed on both archives. Forced colors alone preserved focus. The complete suite caught two outdated assertions for where Today displays harness status; they must pass on the next candidate. Broader release verification remains open.

## Cycle 13 outcome (`04019d2`)

- **Six matched journeys:** **5 Pass / 1 Partial**, unchanged. At native 320 × 500 / 200%, the long Resume action moved 137 CSS px higher (last line y=662.5 → 525.5) but still missed the fold. The leading exception stayed visible 12/12 and exact keyboard task arrivals held at 45/45 in the workflow sample.
- **Hold:** Chrome reduced-motion opening focus remained 0/4 in each matched batch. The drawer itself had no transition, but its descendants were still transitioning inherited visibility. Escape, resizing to desktop and preserving advanced focus passed their sampled controls. Firefox verified reflow and navigation at 390 px; painted focus was inconclusive.
- **Matched diagnostics:** Nielsen 33/40 and visual 4/4/3/3 unchanged. Technical 4/4.5 unchanged; performance not re-rated. Full local suite passed (1,352 Node; 1,107 Python run, two skipped). Broader release gates remain open.

## Cycle 14 outcome (`011f7c4`)

- **Six matched journeys:** 5 Pass / 1 Partial → **6 Pass** in the workflow sample. English first-fold Resume 11/12 → 12/12, Spanish stress 2/3 → 3/3; keyboard task/status landings stayed 63/63. At native 200%, the separate project link begins at y=502.8 in the 500 px stress viewport. Multi-project orientation needs its own probe rather than being inferred from one project.
- **Targeted technical:** Chrome reduced/combined motion first-focus and painted indicator 0/4 → 4/4. Fast Tab, Escape and desktop resize passed; Firefox painted focus still inconclusive. The technical stress sample went 3/5 → 5/5 first-fold passes, with no root overflow. Paired server guard subset 23/23 on both; no independent claim of complete security coverage.
- **Diagnostic and release limits:** Nielsen 33/40, visual 4/4/3/3 unchanged. Technical axes and performance were not re-rated on this narrower retest. Full local suite passed (1,352 Node; 1,107 Python run, two skipped). Latest-build matched timing, live AT and required platform CI remain release verification. A six-journey sample does not imply release readiness.

## Cycle 15 outcome (`42115d1`)

- **Six matched journeys:** **4 Pass / 2 Partial** on both archives with expanded stress. Compared to the older UI's ten names, the disclosure exposes 71/71 or 100/103 names. The workflow reviewer checked exact identities, order and counts 342/342, but the button took focus past earlier new rows on 22/22 intermediate expansions. The terminal cap was explicit as a count but unexplained.
- **Hold:** after desktop wheel scrolling and reverse Tab, the Models summary was focused yet completely covered by the sticky header. Short native-zoom Today with two projects also left the target project name below the fold. Exact task/status navigation still passed 12/12. These probes are broader than cycle 14; do not read 4/6 as a four-to-six comparison with that cycle.
- **Matched diagnostics and checks:** Nielsen 32 → 33/40, visual 4/4/3/3 unchanged, technical 4/4/4 unchanged. Today cold startup +3.9% fixed and +2.4% dense, within the gate (six alternating pairs); direct dense session settled −1.8% with +2,443 B transfer. Server subset 23/23 on both. Full local suite green (1,353 Node; 1,107 Python run, two skipped); portable subset 70/70 on Linux, not Windows verification.
- **Expanded accessibility evidence:** headed active Firefox showed painted focus and reduced-motion drawer recovery on the tested path. Real GNOME Orca consumed live Firefox events and generated speech for the disclosure and list. This is evidence on a sampled path, not coverage of all AT, desktop obscuration in Firefox, or WebKit. Required platform CI and broader review remain open.

## Cycle 16 outcome (`0f2f2cd`)

- **Six matched journeys:** 4 Pass / 2 Partial → **6 Pass**, reconstructing the same reported stress scenarios on both archives. The first folded Resume action showed its project 0/5 → 5/5; exact keyboard task arrivals 18/18 on both. The second action can still need scrolling at native 320 × 500.
- **Model focus:** workflow check first new row 0/33 → 33/33 on intermediate expansions, next batch one Tab away. Independent Chrome wheel/Shift+Tab recovery 0/1 → 1/1 and intermediate first rows 0/14 → 14/14, terminal 3/3 unchanged. The 100/103 cap gained a plain-language explanation.
- **Matched diagnostics:** Nielsen 33 → 34/40; visual 4/4/3/3 unchanged. Live headed Firefox/Orca spoke project-qualified task links 0/2 → 2/2 and the first added row. The second focused link was partially below the short Firefox fold despite the complete spoken name. Technical and performance were not re-rated on this retest. Full local suite passed (1,354 Node; 1,107 Python run, two skipped); release CI and broader gates remain open.

## Cycle 17 outcome (`0fb36c3`)

- **Six matched journeys:** 4 Pass / 2 Partial → **6 Pass** in the new workflow sample. With identical pipeline names, exact focused card 0/16 → 16/16 and immediately readable diagnosis 1/16 → 16/16, including prior stale search. Technical filtered arrivals 0/3 → 3/3; nonexistent target safely fell back to the list.
- **Firefox focus:** whole second Resume text after Tab 4/10 → 10/10 in the workflow height sweep; independent live Orca probe 1/2 → 2/2 with qualified names 2/2. The lower focus-outline edge still clipped. At narrow native zoom reverse Tab from the selected pipeline can partly cover the previous card's Check button, and duplicate visible card titles still omit the project.
- **Diagnostics and gates:** Nielsen 34 → 35/40, visual 4/4/3/3 unchanged. Full local suite passed (1,355 Node; 1,107 Python run, two skipped); scoped/portable testing was Linux only. Matched timing and required platform CI were not rerun. The new partial focus cases are queued for the next cycle.

## Cycle 18 outcome (`8d99a53`)

- **Six matched journeys:** 4 Pass / 2 Partial → **6 Pass** on the stricter workflow sample. Visible project qualification on the selected pipeline heading 0/16 → 16/16 with accessible naming intact. Firefox lower focus ring 1/2 → 2/2; stressed reverse-Tab Check 0/2 → 2/2. The independent technical sample observed complete paint and hit geometry in 0/3 → 3/3 clipping cases. No first-fold or exact-status regression.
- **Matched timing:** six alternating cold pairs per fixture, Today −0.9% fixed and +1.2% dense; both pass the timing gate. Guide still defers Mermaid; opt-in renderer work remains roughly 125 ms in the sample. No fresh full-scope technical re-rating.
- **Diagnostics and gates:** Nielsen 35/40, visual 4/4/3/3 unchanged. Full local suite passed (1,355 Node; 1,107 Python run, two skipped); independent Node 34/34 and Python 33/33 scoped suites also passed both archives. These Linux-only results and narrow browser probes do not substitute for final-commit platform CI or broad accessibility checks.

## Cycle 19 outcome (`b3f5782`)

- **Six selective matched journeys:** 4 Pass / 2 Partial → **5 Pass / 1 Partial**. Diagnosing the recorded failure passed. Settings was partial because stale and confirmed Apply/Undo paths were not rerun; preview/discard remained non-writing in the sampled checkpoints. Nielsen 35/40 and visual 4/4/3/3 unchanged.
- **Archived diagnostics:** independent technical fallback and filtered keyword paths 0/8 → 8/8 each, unfiltered keyword 8/8 on both, candidate Clear/reset 8/8. Lines kept their classification and no new runs were issued. Target-line ring and hit geometry passed 8/8, but Chrome at 390 px clipped the control's lower outline in two themes (control fully painted 6/8). Live Orca sent the full clue 4/4, with extra live-log output in 2/4. Both residual findings are scoped to the next cycle.
- **Verification:** full local suite passed (1,356 Node; 1,107 Python run, two skipped), and portable subset 70/70 on Linux. Final candidate platform CI and wider release verification remain open.

## Cycle 20 outcome (`2c4aafc`)

- **Six matched journeys:** 5 Pass / 1 Partial → **6 Pass**. The archived run diagnostic indicator painted all edges 0/2 → 2/2 at 390 px; full clue without unrelated speech 0/2 → 2/2 in the workflow review. Settings passed on both after repeating stale preview, confirmed Apply and Undo with disposable fingerprints. This was fresh evidence, not a product improvement in Settings.
- **Technical sample:** all six candidate Orca archival probes had zero unsolicited chatter and the requested clue was spoken. A disposable live run announced both markers, so archived silence did not disable live output. Native 200% and desktop sampled cases passed. No change in the diagnostic target or any workflow-start side effect.
- **Diagnostics and gates:** Nielsen 35/40 and visual 4/4/3/3 unchanged. Full local suite passed (1,356 Node; 1,107 Python run, two skipped). Scoped Linux and portable checks passed; current paired timing and required platform CI were not established in this cycle.

## Cycle 21 outcome (`0465696`)

- **Six matched journeys:** **6 Pass** on both in the fixed workflow sample. Distinguishing a requested run by visible status and timestamp without hover 0/8 → 8/8; selected replay marker 0/8 → 8/8 immediately after activation and 0/8 → 6/8 next to the focused clue. Exact replay and diagnosis stayed 8/8. Dense history pushed Run/Check down up to 402 CSS px and initially visible diagnosis fell 4/8 → 2/8; the latest-run remedy can be mistaken for the selected archive.
- **Technical sample:** full focus paint 12/80 → 80/80, visible labels and 44 px targets 80/80, forced-color selection remained identifiable, announced state 2/2 and quiet history clue 2/2. Both refs lost the first live marker in a disposable Orca run; the second was announced. This is not a new regression and does not contradict the result on a different earlier fixture.
- **Diagnostics and gates:** matched Nielsen 33 → 34/40, visual 4/4/3/3 unchanged, technical accessibility and responsive each 4 → 4.5; no timing re-rating. Scoped suites passed. The pinned full suite failed on the now-unused `pipe.histLatest` catalog key; its removal is tested in the next cycle. Final release checks remain open.

## Cycle 22 outcome (`36c7e5b`)

- **Six selective journeys:** 5 Pass / 1 Partial on both (no confirmed Settings writes rerun). Correct archived choice and focused diagnosis stayed 12/12. Explicit archive date/status next to the focused clue 0/12 → 9/12; the three native 200% misses remain. The Latest run remedy is separate and unambiguous when visible.
- **Density:** dense Run/Check rose 219 CSS px at 390 in the technical fixture; native 320 at 200% stayed single-column and dropped 41–65 CSS px across the two fixtures. Whole actions visible on first arrival 4/8 → 6/8 in the workflow sample. Preserve labels and target size while addressing the narrow grid.
- **Live accessibility:** under paired first-poll stress Firefox/Orca first marker 1/2 → 2/2, second 2/2 on both, with quiet archival output. This is a real AT probe but does not establish all timings or platforms.
- **Diagnostics and gates:** Nielsen 34/40 and visual 4/4/3/3 unchanged. Full local suite passed (1,356 Node; 1,107 Python run, two skipped); technical scoped 54/55 → 55/55 after removing the unused label. Timing and wider release verification not rerun.

## Cycle 23 outcome (`60bf8b4`)

- **Six matched journeys:** 5 Pass / 1 Partial on both. Settings confirmed stale prevention and isolated Apply/Undo in this sample. Exact archived clue and its caption became visible together 0/12 → 12/12 in the workflow fixture. The technical fixture saw 20/24 → 24/24, including 4/8 → 8/8 at native 200%, with 24/24 focused clues intact. Both fixtures are distinct reconstructions; do not merge their denominators.
- **Density and trade-off:** native dense Run/Check rose 262.5 CSS px in the workflow test; the two-column technical probe preserved 44 px targets and no root overflow. However, the sticky caption overlapped the first log line 0/12 → 9/12 in controlled outer scrolling and the last 0/12 → 3/12. The caption date can also break inside its ISO token. Diagnosis remains Partial under the strict scroll criterion.
- **Gates and diagnostics:** matched Nielsen 34/40 and visual 4/4/3/3 unchanged; three selected cold timings passed the 10% gate. Guide opt-in retained its 979,846-byte Mermaid transfer; opt-in long task median 132.0 → 135.5 ms in this sample. Full local suite passed (1,356 Node; 1,107 Python run, two skipped); scoped and portable Linux checks passed. Real AT was not repeated, and required platform CI remains open.

## Cycle 24 outcome (`771e3c9`)

- **Six matched journeys:** 5 Pass / 1 Partial → **6 Pass**, including disposable Settings writes and undo. Controlled caption overlap first line 9/12 → 0/12 and last line 3/12 → 0/12; intact date 9/12 → 12/12. Correct outlined and hittable clue plus archive identity held 12/12, with unchanged Run/Check density.
- **Technical sample:** caption visibility 18/18 on both, intact dates 11/18 → 18/18, complete clue and outline 15/17 → 17/17, Tab focus 18/18. Both edge-overlap sweeps 7/7 → 0/7. Scoped server and portable Linux checks passed. No fresh general Nielsen, UI or technical rating from these narrow probes.
- **Gates:** full local suite passed (1,356 Node; 1,107 Python run, two skipped). New timing, live AT on this build, and final platform CI were not established. The next cycle freezes UI changes during a broader verification so the final measurements refer to the same candidate.

## Cycle 25 outcome (`0451fe5`)

- **Frozen UI, broader workflow:** 5 Pass / 1 Partial, diagnostic Nielsen 34/40 and visual 4/4/3/3. Settings protections and exact writes passed in disposable homes; both focused preview headings were entirely under sticky chrome at native 320 × 500 / 200% (preview landings 4/6). This was new coverage, not a regression from the prior identical UI. Dense Usage still buries cost evidence.
- **Hold from live assistive technology:** Firefox/Orca announced neither search failure branch (0/4) despite visible messages, with positive controls for dialogue/entry, exact task and Settings confirmation spoken. Guide opt-in labels/toggle passed 10/10; the pan-region outline clipped in 7/10. Technical diagnostics accessibility/responsive/performance 4/4.5/4.
- **Matched cold gate vs. `v0.8.0`:** six pairs each, Today −3.1% fixed and −4.2% dense; Guide text +1.8%. Guide no longer eagerly requests Mermaid, but opt-in still transfers 979,846 bytes. Isolated Linux scoped/portable gates passed. An independent full-suite run had harness-path overrides that changed its test environment; the four failed cases passed after removing them. The same UI's cycle-24 complete clean run passed; final candidate platform CI remains outstanding.

## Cycle 26 outcome (`9bc08ea`)

- **Six matched journeys:** 5 Pass / 1 Partial on both. At native 200%, preview heading landings 0/4 → 4/4 and stale-plan error focus 0/2 → 2/2, with unchanged write protections. Confirmed Apply/Undo still lost focus when the refreshed form was attached (4/4 completion landings to BODY). Settings remains Partial.
- **Guide:** complete visible pan outline 2/8 → 8/8 in the workflow sample; independent Chrome native spot 0/2 → 2/2. Firefox geometry also improved. These are different scopes.
- **Hold:** both pinned refs missed all real Firefox/Orca search failure announcements (0/4 each). A browser-only explicit `aria-live="assertive"` override queued the full error exactly once on each branch (2/2), with focus retained. This is a verified intervention, not a pass on the pinned build; the source change and matched retest are next.
- **Checks:** scoped Python 60/60 on both. Local suite found one stale assertion expecting the inline listbox alert; it is updated in the next cycle. Required platform CI and final performance verification remain open.

## Cycle 27 outcome (`79f6049`)

- **Six matched core journeys:** 5 Pass / 1 Partial → **6 Pass**. Confirmed Settings completion focus 0/6 → 6/6, with only expected disposable writes and 15/15 guard probes on each pin. The stricter native 200% follow-up remains partial: after Undo, the next Preview repair control is hittable but loses its bottom outline edge.
- **Cost evidence:** visible in the first fold 0/3 → 2/3, same 1.30 with 1/104 models priced in the workflow fixture. The disclosure could be opened and closed with the keyboard at all three sizes, but at 320 × 500 native 200% it initially straddled the fold and then clipped its lower focus edge. A separate native technical fixture verified the collapsed state, priced/unpriced distinction, sorting and preserved focus.
- **Real AT hold cleared on the tested path:** Firefox/Orca search failures 0/4 → 4/4 full messages exactly once, with local results available when applicable. Clear/reopen and newer queries did not expose stale messages in the sampled viewport; both refs still accepted a late response into the hidden dialog, to be fixed separately. No general accessibility rating from this retest.
- **Checks:** full local suite 1,357 Node and 1,107 Python run, two skipped. No fresh Nielsen or technical/performance rating. Final platform CI remains open.

## Cycle 28 outcome (`86f8b1a`)

- **Six matched journeys:** core 6/6 on both, strict native-focus/fold criteria 4 Pass → **5 Pass**. Cost disclosure full outline on Tab/open/close 6/9 → 9/9; post-Undo Preview repair full outline 2/3 → 3/3. Expected real disposable writes and all 45 negative guard probes held on both archives.
- **Cost discovery remains Partial:** first-fold coverage stayed 2/3 despite the 8 CSS px rise. At native 320 × 500, the bottom still reached y=507.6 EN/light and y=531.6 ES/dark. The estimate 1.30 and priced coverage 1/104 stayed unchanged.
- **Search:** Firefox/Orca spoke all four failures. Closing from the input with Escape or from the backdrop stopped late updates, but both archives still accepted a held response into the hidden dialog after native Escape from the dialog body (2/2). No late speech was observed on reopen; repair the native lifecycle to close the explicit no-mutation gate.
- **Checks:** full local suite passed (1,358 Node; 1,107 Python run, two skipped), plus selected local guards and portable tests. No full accessibility or required platform CI claim.

## Cycle 29 outcome (`f76bbc7`)

- **Six matched journeys:** core 6/6 on both; strict 5 Pass / 1 Partial → **6 Pass**. First-fold cost 4/6 → 6/6 in English and Spanish (native 200% and normal widths), exact scoped 1.30 and 1/104 priced unchanged. Full painted Tab/open/close held 18/18. The separate technical native two-locale probe likewise passed 0/2 → 2/2 without overflow.
- **Search:** native Escape from the dialogue body prevented hidden mutation 0/4 → 4/4 in Chrome and 0/2 → 2/2 in the paired Firefox probe. Clean reopen and actual queued Orca error speech exactly once while open (4/4 on each pin) stayed intact. Localized speech, other AT, and WebKit were not covered.
- **Checks:** full local suite passed (1,359 Node; 1,107 Python run, two skipped); scoped guard suite 125/125 Python on each. No fresh Nielsen, visual or performance rating. Freeze the UI for the broader cycle 30 close, then review the criteria using both the wins and the unresolved coverage.

## Cycle 30 outcome (`7a955d2`)

- **Frozen milestone:** 6 Pass in the fixed sample; 5 Pass / 1 Partial with the added custom Settings target. An install used an explicit Codex skills directory, but portal startup omitted that override; confirmed Apply created 21 unpreviewed links in the fallback directory and Undo left them. No write before confirmation. Keep the write-scope gate open.
- **Fresh diagnostics:** Nielsen **33/40**, visual **4/4/3/3**, technical **4.5/4.5/4**. Native Escape clean 8/8; real Orca search error exactly once 4/4; Guide focus and a visible label 8/8. Of 52 tested Settings/Guide focus landings, 51 had complete outline paint; one 390px Undo safe-choice bottom edge clipped although the control remained hittable.
- **Cold timing vs v0.8.0:** Today −24.1% fixed, −12.9% dense at the common milestone. Guide opt-in 979,846 bytes, median long tasks 117 ms flowchart and 82 ms sequence. Full local suite and Linux portable checks passed (1,359 Node; 1,107 Python run, two skipped in the full suite); required platform CI still open. No product change from cycle 29.
- **Checkpoint completed:** use [rubric v3](portal-review-rubric-v3.md) from cycle 31, with this snapshot as the bridge. Keep the cycle 30 scores under v2; the updated gates do not rewrite them.
