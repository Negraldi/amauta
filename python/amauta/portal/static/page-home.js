"use strict";
// Home page: recent activity, spending, health and the skill-impact rail (#/).
// Part of the portal UI split by page (plan N11); shares the globals of app.js, loaded before boot.js.

function localDays(days) {
  const by = new Map();
  for (const d of days) for (const i of d.items) { const day = R.fmtDate(i.ts); if (!by.has(day)) by.set(day, []); by.get(day).push(i); }
  return [...by.entries()].filter(([day]) => day !== "-").sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([day, items]) => ({ day, items: items.sort((a, b) => (String(a.ts) < String(b.ts) ? 1 : -1)) }));
}
// The feed shows the HOME_DAYS most recent days; Show more adds as many again (client side, the server sends them all).
const HOME_DAYS = 5, DAY_ROWS = 20; // a day opens on DAY_ROWS rows, then "Showing 20 of 31" and Show more
// "12 messages, 21:10", or only the time when the title already says the rest (the server leaves `what` empty then). The
// day heading carries the date. A session's time is its last message, so it says so; one that began on an earlier day also
// gives its full start ("started 2026-11-09 06:26, last active 15:40"), never the start date next to the end time.
const startedBefore = (i, day) => {
  const start = i.started ? R.fmtDate(i.started) : day;
  return start !== day ? t("home.startedOn", { date: R.fmtDateTime(i.started) }) : "";
};
const feedTime = (i) => {
  const time = R.fmtDateTime(i.ts).slice(11) || "?";
  return i.kind === "session" ? t("home.lastActive", { time }) : time;
};
const feedTail = (i, day) => [i.what ? groupDigits(ts(i.what)) : "", startedBefore(i, day), feedTime(i)].filter(Boolean).join(", ");
// The feed reads only the newest items; when the server says that read was cut, the oldest day may be missing some of its items (T16b).
const dayBlock = (d) => h("section", { class: "page-section day" }, h("h3", null, d.day),
  pagedList(d.items, DAY_ROWS, (i) => h("li", null, h("span", { class: "muted" }, `${kindLabel(i.kind)} `), link(i.kind, i.id, i.title), h("span", { class: "muted" }, ` · ${feedTail(i, d.day)}`))),
  d.cut ? h("p", { class: "muted day-cut" }, t("home.dayCut")) : null);
function activityBlock(days, cut) {
  if (!days.length) return h("p", { class: "muted" }, t("home.empty"));
  const all = localDays(days);
  if (cut) all.at(-1).cut = true;
  const box = h("div", null, all.slice(0, HOME_DAYS).map(dayBlock));
  if (all.length <= HOME_DAYS) return box;
  let shown = HOME_DAYS;
  const more = h("button", { type: "button" }, t("home.showMore")), wrap = h("div", null, box, more);
  more.addEventListener("click", () => {
    const added = all.slice(shown, shown + HOME_DAYS).map(dayBlock);
    box.append(...added);
    shown += added.length;
    if (shown >= all.length) wrap.replaceChildren(box); // everything shows: nothing more to ask for
    added[0].setAttribute("tabindex", "-1"); // focus moves to the first new day, never lost with a removed button
    if (added[0].focus) added[0].focus();
  });
  return wrap;
}
function spendingBlock(sp) {
  if (!sp.available) return h("p", { class: "muted" }, t("home.noSpending"));
  const longest = sp.windows.at(-1) || {};
  if (sp.windows.every((w) => KINDS.every(([k]) => !w[k]))) { // zeros read as "spent nothing": say there is nothing in the window
    return h("div", null, h("p", { class: "muted" }, t("home.noTokens", { n: fmt(longest.days || 30) })),
      h("p", null, link("usage", "", t("home.openActivity"))));
  }
  const by = Object.fromEntries(sp.windows.map((w) => [w.days, w]));
  const cols = sp.windows.map((w) => w.days);
  const dayHeads = () => cols.map((d) => h("th", { class: "n" }, t("home.days", { n: fmt(d) })));
  const compact = (head, rows) => scrollBox(h("table", { class: "compact" }, h("thead", null, h("tr", null, head)), h("tbody", null, rows)));
  return h("div", null,
    compact([h("th", null, t("home.tokens")), ...dayHeads()],
      KINDS.map(([k, label]) => h("tr", null, h("td", null, t(label)), cols.map((d) => h("td", { class: "n" }, short(by[d][k])))))),
    sp.runtimes && sp.runtimes.length > 1 ? h("div", null, h("h3", null, t("home.byRuntime")),
      compact([h("th", null, t("col.runtime")), ...dayHeads()], sp.runtimes.map((r) => h("tr", null, h("td", null, runtimeName(r.runtime)),
        r.windows.map((w) => h("td", { class: "n" }, short(KINDS.reduce((a, [k]) => a + (w[k] || 0), 0)))))))) : null,
    h("p", null, t("home.cacheRatio", { n: fmt(cols[cols.length - 1]) }) + " ", h("strong", null, pct(sp.cache_hit_ratio))),
    sp.top_models.length ? h("div", null, h("h3", null, t("home.topModels")), h("ul", { class: "refs" }, sp.top_models.map((m) => h("li", null, m.model, h("span", { class: "muted" }, " " + t("home.tokensN", { n: short(m.tokens) })))))) : null,
    h("p", null, link("usage", "", t("home.usageDetails"))));
}
// "Is anything broken today?": the harness health sentence (same count as the Catalog); its component count links to the overview.
// `parts` are the three requests it reads, already started by viewHome so they run beside the page's own.
async function homeStatus(health, parts) {
  if (!health || !health.installed) return h("p", { class: "lead warn" }, "▲ ", link("harness", "", t("harness.notInstalled")));
  const [hs, comps, skills] = await parts;
  const again = () => homeStatus(health, STATUS_PARTS()); // Retry asks for the lede's three requests again, nothing else
  if (!hs) return errorNote(null, t("part.harnessStatus"), again); // the lede is never dropped silently
  if (!hs.installed) return null; // the overview itself says how to install
  return [healthLine(hs, comps, skills), comps && !skills ? errorNote(null, t("part.skills"), true) : null];
}
const STATUS_PARTS = () => Promise.all(["harness", "harness/components", "skills"].map((p) => api(p).catch(() => null)));
function impactRankBlock(rk) {
  if (!rk || !rk.available) return null;
  const line = (r) => h("li", null, `${r.verdict === "better" ? "▼" : "▲"} `, link("skill", r.skill, r.skill),
    h("span", { class: "muted" }, " " + t("home.rankLine", { delta: R.fmtDelta("error_rate", r.delta, words()), n: fmt(r.n), sessions: fmt(r.sessions) })));
  const list = (title, rows) => (rows.length ? h("div", null, h("h3", null, title), h("ul", { class: "refs" }, rows.map(line))) : null);
  const none = !rk.best.length && !rk.worst.length;
  return h("div", null,
    none ? h("p", { class: "muted" }, t("home.noRank", { n: fmt(rk.min_sessions) })) : null,
    list(t("home.lowerError"), rk.best), list(t("home.higherError"), rk.worst),
    h("p", { class: "muted" }, t("home.rankFoot", { ranked: fmt(rk.ranked), tracked: fmt(rk.tracked), days: fmt(rk.days) }) + " " + ts(rk.note)));
}
// ---- the focus (0.8.1): "Needs attention" and "Resume work" share the first viewport, on every width ----
const FAILED = ["failed", "timeout", "abandoned"];
const warnItem = (...kids) => h("li", { class: "focus-item" }, h("span", { class: "focus-mark", "aria-hidden": "true" }, "▲"),
  h("span", null, ...kids));
function pipelineAlerts(d) {
  if (d.error) return [warnItem(t("focus.pipesFailed"), " ", h("span", { class: "muted tok" }, plainReason(d.error)), " ",
    link("pipelines", "", t("pipe.open")))];
  if (!d.available) return [];
  const out = [];
  for (const pr of d.projects || []) for (const p of pr.pipelines) {
    const name = `${p.name || p.id} (${pr.name})`;
    const href = R.routeHash({ kind: "pipelines", query: { pipe: pipelineKey(pr, p) } });
    const open = () => h("a", { href }, t("focus.openRun"));
    const failed = p.last && FAILED.includes(p.last.status);
    if (failed) out.push(warnItem(t("focus.runFailed", { name, status: t(`pipe.s.${p.last.status}`) }), " ", open()));
    if ((p.schedules || []).some((sc) => sc.state === "missed")) out.push(warnItem(t("focus.missed", { name }), " ", open()));
  }
  return out;
}
// The harness itself: a runtime where amauta is installed but its instruction blocks are missing, or disabled components.
function harnessAlerts(comps) {
  if (!comps) return [];
  const out = missingBlocks(comps).map((key) => warnItem(t("focus.noBlocks", { runtime: t(RUNTIME_KEYS[key]) }), " ",
    link("harness", "", t("focus.openHarness"))));
  const off = Array.isArray(comps.groups) ? disabledCount(comps) : 0;
  if (off) out.push(warnItem(tn("harness.health.attention", off, { n: fmt(off) }), " ", link("harness", "", t("focus.openHarness"))));
  return out;
}
function blockedAlerts(f) {
  const rows = f.blocked.map((b) => warnItem(t("focus.blocked"), " ", focusTaskLink(b),
    h("span", { class: "muted" }, ` · ${b.feature_title} (${b.project})`)));
  const more = f.blocked_total - f.blocked.length;
  return { rows, more };
}
function attentionPanel(f, pipes, comps) {
  const blocked = blockedAlerts(f), items = [...harnessAlerts(comps), ...pipelineAlerts(pipes), ...blocked.rows];
  const clear = h("p", { class: "focus-clear" }, h("span", { "aria-hidden": "true" }, "✓ "), t("focus.clear"));
  const list = (rows) => h("ul", { class: "focus-list" }, rows);
  const first = 1, rest = items.slice(first);
  const more = blocked.more > 0 ? h("p", { class: "muted" }, tn("focus.blockedMore", blocked.more, { n: fmt(blocked.more) })) : null;
  const extra = rest.length ? h("details", { class: "focus-extra" }, h("summary", null,
    tn("focus.moreAlerts", rest.length, { n: fmt(rest.length) })), list(rest), more) : more;
  return h("section", { class: "focus-panel focus-attention", "aria-labelledby": "focus-attention" },
    h("h2", { id: "focus-attention" }, t("focus.attention")), items.length ? list(items.slice(0, first)) : clear, extra);
}
function resumeItem(r, many) {
  const n = r.next, label = many ? t("focus.nextProject", { project: r.project }) : t("focus.next");
  const target = n ? focusTaskLink(n, many ? `${label} ${n.title}` : null) : null;
  target?.addEventListener("focus", () => {
    if (target.getBoundingClientRect?.().bottom > globalThis.innerHeight) target.scrollIntoView({ block: "nearest" });
  });
  const next = target ? h("p", { class: "focus-next" }, label, " ", target,
    h("span", { class: "muted" }, ` · ${t("focus.progress", { done: fmt(n.done), total: fmt(n.total) })}`)) : null;
  const sess = r.session ? h("p", { class: "muted" }, t("focus.lastSession"), " ", link("session", r.session.id, r.session.title)) : null;
  return h("li", { class: "focus-project" }, next, h("p", { class: "focus-name" }, link("project", r.project, r.project),
    r.last ? h("span", { class: "muted" }, ` · ${t("focus.lastActive", { at: R.fmtDateTime(r.last) })}`) : null), sess);
}
function resumePanel(f) {
  const more = f.resume_total - f.resume.length;
  return h("section", { class: "focus-panel focus-resume", "aria-labelledby": "focus-resume" },
    h("h2", { id: "focus-resume" }, t("focus.resume")),
    f.resume.length ? h("ol", { class: "focus-list" }, f.resume.map((r) => resumeItem(r, f.resume_total > 1)))
      : h("p", { class: "muted" }, t("focus.resumeEmpty")),
    more > 0 ? h("p", null, link("project", "", tn("focus.allProjects", more, { n: fmt(more) }))) : null);
}
const NO_FOCUS = { resume: [], resume_total: 0, blocked: [], blocked_total: 0 }; // an older server sends none
const focusBlock = (f, pipes, comps) => h("div", { class: "focus" }, attentionPanel(f || NO_FOCUS, pipes, comps),
  resumePanel(f || NO_FOCUS));

// The focus answers the quick check first; then the feed and the rail in reading and tab order (feed first, rail on the right
// when wide, under the feed in one column).
async function viewHome() {
  const [hm, loaded, parts] = await Promise.all([api("wiki/home"), loadPipelines(), STATUS_PARTS()]); // all five requests start together
  const pipes = await pipelinesRail(loaded);
  const status = await homeStatus(hm.health, parts);
  const stamps = hm.activity.flatMap((d) => d.items.map((i) => i.ts)); // the filter bar, and its line, is not on Today
  const newest = stamps.filter(Boolean).sort().at(-1);
  const asOf = newest ? h("p", { class: "muted data-at" }, t("home.asOf", { at: R.fmtDateTime(newest) })) : null;
  const head = h("header", { class: "page-head today-head" }, h("h1", null, t("home.title")));
  return [head, focusBlock(hm.focus, loaded, (await parts)[1]), h("div", { class: "page home" },
    h("article", { class: "doc" }, h("h2", null, t("home.recent")), asOf, activityBlock(hm.activity, hm.activity_cut)),
    h("aside", { class: "rail", "aria-label": t("home.railLabel") }, status, railBlock(t("nav.pipelines"), pipes),
      railBlock(t("nav.spending"), spendingBlock(hm.spending)), railBlock(t("home.skillImpact"), impactRankBlock(hm.impact))))];
}
// Lint: candidates worth a second look, counted per check and linked to their pages. Wording is "review", never a verdict.
