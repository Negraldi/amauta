# Amauta 0.8.1: redesign the local workspace around the user's questions

Status: candidate implemented in `feat/portal-0.8.1`; latest independent confirmation under the original rubric completed on `5adce17`.
Follow-up fixes are not covered by those scores. No release decision or publication. Baseline: `v0.8.0` (`06c9c5a`).

The portal should help the owner **resume work, verify its evidence, and resolve an exception** before it asks them
to browse everything the harness knows. Today gives both **Needs attention** and **Resume work** a clear place in the
first viewport. Put meaningful exceptions first when present, but keep the resume action visible. With no exception,
show one short all-clear line and let the resume action lead. On narrow screens stack the two before spending or feed
history. It serves the same person as a developer, statistician, data scientist,
analyst, and operator. **Operate** is the mode for work, runs, and settings; **Read** is the mode for wiki, memory,
and guide. Keep those jobs related without making the reader use the same layout for both.

## Review of the current portal

Sources: `docs/PRODUCT.md`, `docs/DESIGN.md`, the route inventory in `docs/portal.md`, and the earlier
[critique checklist](audits/portal-critique-checklist.md). The checklist is regression history, not a list of current bugs.
I opened the current build in Chromium with a disposable state, synthetic SQLite data, and an isolated browser profile.
I inspected six rendered views: Today (1440 and 390 px), Projects and Harness (1440 px), Usage (1024 px),
and Settings (390 px). These were Spanish, light-theme snapshots, not a complete baseline or a usability study.

| Observed in this sample | Why it matters | Candidate change |
| --- | --- | --- |
| At 390 px, Today placed the entire spending table and a Pipelines error above the recent feed. | A quick check on a small window pays the cost of secondary information first. The pipeline error was observed in this fixture, not established as a production outage. | Show the first useful recent item and meaningful exceptions before details; label unavailable data by cause. |
| Usage showed three separate empty sections for the same 30-day selection; the lifetime warning sat under scoped filters. | The user must work out whether the selection is empty, the import is incomplete, or the numbers refer to another window. | One explanation and recovery action for a truly empty scope; keep partial, unavailable, not recorded and zero distinct. Label lifetime signals separately. |
| Projects surfaced discovery provenance and raw folder paths at the same level as project status. | Explaining why a folder appears is useful, but it competes with identifying what to resume. | Lead with last useful activity and next available action; keep provenance accessible as secondary detail. |
| The Harness overview spent several lines explaining different component counts before the runtime table. Settings on a phone showed repeated help under individual controls. | Correct counts and safe writes matter, but the operator has to read before seeing what applies or what will change. | Make scope visible on each count. Group options by outcome; keep preview, confirmation, diff and undo together. |

Keep deep links/backlinks, keyboard search, clear local rendering, the plain-table precision, and guarded writes.
Unknown from this pass: dark/custom themes, English, busy data, actual keyboard and assistive-technology workflows,
end-to-end graph/pipeline actions, and systematic response times. Establish those before assigning a baseline grade.

## Scope: every surface, in five implementation slices

| Slice | In scope | What it must prove |
| --- | --- | --- |
| 1. Shell and Today | Sidebar, header, breadcrumbs, menus, global search, refresh, theme/language, responsive foundations and Today. | A recent item or meaningful exception is easy to find from the first viewport; deep links and keyboard focus survive navigation. |
| 2. Work | Projects list and all project tabs; ODD feature details; siblings; pipelines, schedules, run history, console, check/run/cancel; graph connect and sync entry points. | Resume a known project, see why a run needs attention and reach its first useful error. Distinguish failure, abandoned, cancelled and stale inputs. |
| 3. Knowledge and reading | Memory, memory files, revisions/backlinks, Quality, graph list and node details, diagrams and list fallbacks, Guide and deep links. | Locate a decision and its provenance; explore a graph or read a usable equivalent without needing a pointer or a wide screen. |
| 4. Activity and harness | Usage, costs/cache, all session and tool/skill segments and detail pages, skill impact, Harness overview, every Catalog kind and detail page, Security. | Explain scope, period, freshness, runtime and limits on each comparable number. Find protection or component details without learning internal names. |
| 5. Settings and integration | Preferences, Projects and siblings, Appearance, custom themes, guarded change/undo, launcher startup and lifecycle messages, associated guides. | Preview and discard with no writes, identify affected runtimes and recover focus; safely apply and undo only in disposable fixtures. |

Cross-cutting: all states and responsive variants, including missing/partial/error, long or untrusted content, and
both runtime profiles. Preserve existing URL hashes, link targets and preference data with explicit compatibility
checks. No network dependencies, framework migration, remote portal access, credential exposure, new write endpoint
by default, or additional runtime coupling. Keep the established Andean ledger identity; redesign the information
architecture, layout and interaction patterns across the full portal. A new theme alone does not meet the brief.

## Execution and review gates

1. **Baseline, before design.** Capture reproducible fixture families: first run/empty, normal with both runtimes,
   dense, and partial/failure. Use a stable seed and dates in scope; no account data or real projects. Track routes,
   tabs, item types, states, layout, language and theme by checklist cell. Use Chromium on 390, 768, 1024 and 1440 px;
   include 375 px for existing regressions, plus Firefox parity for critical flows. Cover light/dark, English/Spanish,
   and a deliberately difficult custom theme. Use pairwise coverage for the large matrix but run the full critical
   scenarios on mobile and desktop; never mark unsampled cells as seen.
2. **Shape and prototype.** Prototype Today with an actionable exception, an all-clear state and a narrow viewport;
   keep both attention and resume in view. Include a project/run detail,
   and a memory or graph detail plus a settings confirmation. Test terminology, hierarchy and navigation before
   porting other routes. Use Impeccable `shape`, then compare three structurally different directions before selection.
3. **Build in slices.** Put tokens and primitives in the portal's shared CSS, keep shell/router concerns separate from
   page renderers, retain Python API contracts unless a change genuinely helps the user, and keep docs and tests with
   each change. Use Impeccable `harden` for edge cases and `adapt` for smaller views; use `polish` only at the finish.
4. **Independent review.** A reviewer runs Impeccable `critique` and scores the ten Nielsen heuristics; a separate
   reviewer runs browser accessibility, responsive, performance and Impeccable `audit`/detector checks without seeing
   the first score. Record route, fixture, device, failure, severity and evidence. Fix priority issues together and
   recheck the same scenarios after each batch. Keep the rubric fixed within each ten-cycle block. If a cycle finds no actionable
   improvement, record the limit of the evidence rather than re-running an unchanged review.

| Dimension | Proposed exit gate |
| --- | --- |
| UX and information architecture | Target **40/40 Nielsen**, with evidence for each of the ten heuristics. Report the actual score on the same task set; no averaging a failed dimension away. |
| UI quality | Target **5/5 in every dimension**: hierarchy, consistency, readability and responsive behavior. Require independent ratings, screenshots and reasons; report untested states separately. |
| Critical flows | Every scenario succeeds without a workaround: resume a project, diagnose a failed run, explain a scoped cost, locate a memory, and preview/discard a setting. From Today to a visible actionable item: at most two clicks. |
| Accessibility | WCAG 2.2 AA is the goal; no open critical/serious automated findings or known WCAG blockers on tested flows. Verify keyboard order, focus recovery, text zoom/reflow, labels, contrast, screen-reader announcements and reduced motion manually. |
| Performance and reliability | No more than 10% regression on the median usable-render time of the reference fixture, same browser and machine across at least five runs; report dense fixture results separately. No silent caps, no accidental writes, no blockers or high-severity UI defects. |
| Release | Old links and settings still work; no weaker host/origin/token checks or extra permissions. Relevant portal tests, full `npm test`, Linux/macOS CI and the portable Windows job pass. |

## Rubric review every ten cycles

Review the rubric after every tenth cycle. Cycle 10 established [rubric v2](portal-review-rubric-v2.md); no separate checkpoint was
held at cycle 20. Cycle 30 established [rubric v3](portal-review-rubric-v3.md); cycle 40 established [rubric v4](portal-review-rubric-v4.md).
The final checkpoint is cycle 50.
Do not reinterpret past scores retroactively. Cycle 50 closes this redesign; do not start cycle 51.

After closing cycle 50, run the release checks on the exact candidate commit, including the full suite and GitHub CI on Linux,
macOS and portable Windows. If the release gates pass, publish `v0.8.1` on GitHub with migration notes and known limitations.
If a gate blocks publication, record the blocking evidence at closeout instead of publishing or extending the cycle series.

1. Close the milestone cycle under the current rubric. Record its score, comparable changes from the preceding cycle, and coverage gaps.
2. Use evidence from the preceding ten cycles to decide which criteria to keep, revise, add, retire, or merge. Explain the reasons.
   Keep safety, compatibility and release gates separate from ratings.
3. If the criteria change, version the new rubric and use the same milestone candidate as its baseline. Carry forward unchanged
   measures and show old and new results side by side where evidence permits. If no criteria change, record why. Unmeasured states
   stay unverified; a higher score under different criteria does not demonstrate a product improvement.
4. Continue independent review and corrections under the resulting rubric. Report improvements, regressions, and open blockers
   after each cycle.

## Observed review results

| Sample | Nielsen | UI hierarchy / consistency / readability / responsive | Technical accessibility / responsive / performance |
| --- | --- | --- | --- |
| `v0.8.0`, separate design and technical reviews | 28/40 | 3 / 4 / 4 / 3 | 4 / 4 / 3 |
| Round 1, independent reviewers | 30/40 | 4 / 4 / 4 / 4 | 4 / 4 / 4 |
| Round 2 confirmation, `a64ec45`, after the provider recovered | 31/40 | 4 / 4 / 4 / 4 | 4 / 4 / 4 |
| Round 3 confirmation, `df5c860`, independent samples | 29/40 | 4 / 4 / 3 / 3 | 4 / 4 / 4 |
| Round 4 confirmation, `be124f7`, independent samples | 29/40 | 4 / 4 / 3 / 3 | 3.5 / 5 / 4 |
| Round 5 confirmation, `a66cd32`, independent samples | 31/40 | 4 / 4 / 3 / 3 | 4 / 4.5 / 4 |
| Round 6 confirmation, `bd587aa`, independent samples | 29/40 | 4 / — / — / 3* | 4.5 / 4 / 4 |
| Round 7 confirmation, `c1544aa`, independent samples | 27/40 | 4 / 4 / 3 / 3 | 3 / 4 / 4 |
| Round 8 confirmation, `fab5519`, independent samples | 30/40 | 4 / 4 / 3 / 3 | 4 / 4.5 / 4 |
| Round 9 confirmation, `288ca2a`, independent samples | 33/40 | 4 / 4 / 4 / 4 | 4 / 4 / 4 |
| Round 10 confirmation, `5adce17`, independent samples | 33/40 | 4 / 4 / 4 / 3 | 4.5 / 4.5 / 4 |

*Round 6 used a different visual rubric: hierarchy/composition 4, typography/readability 4, color/cohesion 4,
responsive/interaction 3 (15/20). Do not treat the differently named axes as a like-for-like trend.

Round 2 confirmed both Today panels in the first viewport at 390, 1024 and 1440 px using a synthetic fixture. The
technical reviewer found no page overflow in its sample and one Impeccable advisory on a transient popover shadow,
judged a false positive. Browser checks included preview/discard, not Apply. Detail routes, live screen readers,
large installations, real 200% zoom and Firefox were not covered systematically. This is not a WCAG certification.

Both reviewers found the mobile sort focus bug. Follow-up changes restore focus to the selector and remove clipped
sort headers from Tab order; Guide contents follow the title and match the selector's numbering. The Settings preview
now sits by the action that started it and explains why managed files may be included. Do not infer a new score from
these fixes.

Round 3 confirmed bidirectional mobile sorting and focus retention, and English startup fetched only its own catalog.
The lower design score reflects a stale Settings preview that could still be confirmed after editing and issues in help,
recovery and narrow-screen reading. The technical review also found a transient sidebar focus stop on resize.
Round 4 confirmed stale preview invalidation with no Apply requests, retained focus on resize, and reflow at native
200% in sampled Chrome routes. Expanded keyboard coverage revealed the open drawer's covered Menu button and the
confirmation's disabled focus target. An expanded detail sample revealed silently clipped session models and deeply
buried feature tasks. Median cold English Today time was 256 ms at `v0.8.0` vs. 278 ms at `be124f7` (five matched runs
per version, process spawn to H1); navigation-to-H1 was 88 vs. 111 ms. Mobile Guide loaded ~980 KB of Mermaid before
showing the outline, with a 445 ms main-thread task. Neither measurement is field or cross-platform evidence.

Round 5 independently verified covered drawer stops were removed, confirmation focus and cancellation work, the session
model cap is explicit, and both Memory return links preserve the store. Phone Guide initial transfer dropped from
1.186 MB to 0.207 MB. In a separate seven-triplet test the Today paired median differences vs. 0.8.0 were +7 ms
(process-to-H1) and +3 ms (navigation-to-H1), within the 10% gate on that isolated fixture. Dense task links,
Undo-preview discard, expensive desktop diagrams and phone Guide focus remained open at the pinned commit.

Round 6 verified the named task arrives 12–13 px below the sticky bar, the Guide control stays visibly focused
through the SVG swap, and discarding the Undo preview restores Applied and its action without issuing Undo. The
feature nevertheless labelled blocked as pending; dense Today pushed Resume below the fold. The technical sample
found a 320 px Memory Quality overflow and a ~600 ms desktop Guide task; mobile still made zero initial Mermaid
requests. Matched Today medians grew 2.2% (spawn) and 1.2% (navigation) vs. `a66cd32` on the same synthetic fixture.

Round 7 confirmed blocked status, the leading session summary, first-viewport Today panels at 390 × 844 without zoom,
and that Memory Quality no longer overflowed at 320 px. At native 200%, narrow Today still needs vertical scroll to
Resume. Desktop initial Guide transfer dropped 82.5% (about 1.188 MB to 0.208 MB), but the first opt-in flowchart
opened on an empty patch of a roughly 13,658 × 5,321 px SVG. Broader focus coverage also reproduced two older
failures: a Memory Quality heading under the sticky bar and cold task jumps displaced by late fonts.

Round 8 verified eight of eight visible Memory Quality headings in the tested keyboard/zoom matrix and recovery
from a deterministic late font swap without undoing manual scrolling. Diagram panning no longer moved the toggle.
The Guide result was not a universal pass: one reviewer saw a visible label with space below the control; the other
reproduced a blank initial flowchart at both widths, even with space. Treat the varied diagram geometry as an open
failure rather than averaging the results. Guide opt-in median long task was 130 ms; startup still made no Mermaid request.

Round 9 confirmed first Name sort parity and clearing an empty scoped Activity view without changing its seven-day
range. The paired technical sample found 10/12 opens with complete real SVG labels from near the fold vs. 0/12 on
`fab5519`; both misses were the sequence diagram at native 200%. No initial Mermaid request; opting in still fetched
979,846 bytes. In that targeted same-session comparison, technical ratings were 3/3/4 → 4/4/4; the historical Round 8
ratings in the table reflect a different technical sample and are not overwritten.

Round 10 verified 16/16 near-fold opens with a complete painted label and visible Guide-toggle focus, including
previous native 200% sequence misses. Median flowchart and sequence long tasks were 123 and 81 ms; no startup
Mermaid request was seen. Mobile Settings overlap and Engram return focus remained open on the pinned commit.
The full suite passed (1,351 Node tests; 1,107 Python tests run, two skipped). The new rubric's baseline records
those observations, plus untested cost, pipeline, write, assistive technology and cross-platform release checks.
The 40/40 and 5/5 targets are not met; do not mark this redesign release-ready as a whole.
