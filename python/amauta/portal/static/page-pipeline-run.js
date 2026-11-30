"use strict";
// Pipelines, the run side (plan S1b'): a step in the flow row, the console (error lines marked, first error, a filter by
// step, follow output, copy, clear), following a run by polling its events with a timer against the usual duration,
// and the notice when a run ends. Output is text only, never markup. Shares the globals of app.js and page-pipelines.js.

const PIPE_POLL_MS = 700;
const STEP_MARK = { ok: "✓", failed: "✗", timeout: "⏱", cancelled: "■", skipped: "–", running: "…", idle: "○", abandoned: "⚠" };
const LINE_LEVEL = [["error", /\b(error|exception|traceback|failed|fatal)\b/i], ["warn", /\bwarn(ing)?\b|^retrying in /i]];

// "1:15", or "1:02:03" past an hour.
function fmtClock(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const two = (n) => String(n).padStart(2, "0");
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
}

// A step in the flow row: mark (never color alone), number and name, its kind, its last duration, and Only this.
function stepItem({ name, n, id, type, seconds, enabled, onlyThis }) {
  const mark = h("span", { class: "pipe-mark", "aria-hidden": "true" }, STEP_MARK.idle);
  const state = h("span", { class: "visually-hidden" }, ` (${t("pipe.s.idle")})`);
  const time = h("span", { class: "muted" }, seconds == null ? "" : ` ${R.fmtDecimal(seconds, 1)} s`);
  const onlyLabel = t("pipe.onlyLabel", { n, step: name });
  const only = h("button", { type: "button", class: "link", disabled: !enabled, "aria-label": onlyLabel }, t("pipe.only"));
  only.addEventListener("click", () => onlyThis(n, name));
  const kind = type ? h("span", { class: "pipe-kind" }, t(`pipe.type.${type}`)) : null;
  const label = h("span", null, `${n}. ${name}`);
  const li = h("li", { "data-status": "idle", "data-id": id || String(n) }, mark, " ", label, state, " ", kind, time, " ", only);
  li.setStatus = (status) => {
    li.setAttribute("data-status", status);
    mark.textContent = STEP_MARK[status] || "?";
    state.textContent = ` (${t(`pipe.s.${status}`)})`;
  };
  const off = h("span", { class: "muted" }, "");
  li.append(off);
  li.setOff = (yes) => { li.setAttribute("data-off", String(yes)); off.textContent = yes ? ` (${t("pipe.offMode")})` : ""; };
  // The stage joins the name with no-break spaces, so on a phone it never wraps onto a line of its own.
  li.setStage = (k) => label.append(h("span", { class: "muted" }, `\u00a0·\u00a0${t("pipe.stage", { n: k }).replace(/ /g, "\u00a0")}`));
  li.setSeconds = (s) => { time.textContent = s == null ? "" : ` ${R.fmtDecimal(s, 1)} s`; };
  return li;
}

function consoleTools(out, lines, stepNames) {
  const copy = h("button", { type: "button" }, t("pipe.copy"));
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      copy.textContent = t("pipe.copied");
    } catch (_) {
      copy.textContent = t("pipe.copyFailed");
    }
    setTimeout(() => { copy.textContent = t("pipe.copy"); }, 1500);
  });
  const clear = h("button", { type: "button" }, t("pipe.clear"));
  const first = h("button", { type: "button", disabled: true }, t("pipe.firstError"));
  first.addEventListener("focus", () => keepFocusClear(first));
  const options = [h("option", { value: "" }, t("pipe.allSteps")), ...stepNames.map((n, i) => h("option", { value: String(i) }, n))];
  const filter = h("select", { "aria-label": t("pipe.showLines") }, options);
  const applyFilter = () => {
    for (const l of lines) l.hidden = Boolean(filter.value) && l.getAttribute("data-step") !== filter.value;
  };
  filter.addEventListener("change", applyFilter);
  const diagnostic = consoleDiagnostic(first, filter, applyFilter, out);
  const reset = () => { out.replaceChildren(); lines.length = 0; diagnostic("clear"); };
  clear.addEventListener("click", reset);
  const follow = h("input", { type: "checkbox" });
  follow.checked = true; // the browser keeps it in step with the box; `add` reads it
  const tools = h("div", { class: "actions" }, filter, first, h("label", null, follow, " ", t("pipe.follow")), copy, clear);
  return { tools, diagnostic, reset, filter, follow };
}

// A recorded failing step is useful even when its output has no error keyword.
function consoleDiagnostic(button, filter, applyFilter, out) {
  let error = null, fallback = null;
  button.addEventListener("click", () => {
    const line = error || fallback;
    if (!line) return;
    if (line.hidden) { filter.value = line.getAttribute("data-step"); applyFilter(); }
    revealConsoleLine(out, line);
  });
  return (kind, line) => {
    if (kind === "clear") error = fallback = null;
    else if (kind === "error") error ||= line;
    else fallback ||= line;
    button.textContent = t(error || !fallback ? "pipe.firstError" : "pipe.failedStepOutput");
    setDisabled(button, !(error || fallback));
  };
}

function revealConsoleLine(out, line) {
  line.setAttribute("tabindex", "-1"); line.focus({ preventScroll: true });
  const wrapper = out.getAttribute("aria-live") === "off" && out.closest?.(".pipe-console-log");
  if (!wrapper) { line.scrollIntoView?.({ block: "center" }); return; }
  wrapper.scrollIntoView({ block: "start" });
  const box = out.getBoundingClientRect(), row = line.getBoundingClientRect();
  out.scrollTop += row.top - box.top - Math.max(0, (box.height - row.height) / 2);
}
const runDate = (at) => h("span", { class: "run-date" }, at.split(" ").flatMap((part, i) => [i ? " " : "", h("span", null, part)]));

// The console of one card. `add(e)` appends a line event; `reset()` empties it for another run.
function pipeConsole(stepNames) {
  const out = h("pre", { class: "console", role: "log", "aria-label": t("pipe.console"), "aria-live": "off" });
  const lines = [];
  const { tools, diagnostic, reset, filter, follow } = consoleTools(out, lines, stepNames);
  const caption = h("p", { class: "muted pipe-replay-caption", hidden: true });
  const box = h("div", { class: "pipe-console", hidden: true }, tools, h("div", { class: "pipe-console-log" }, caption, out));
  const replayLabel = (run) => {
    caption.hidden = !run;
    caption.replaceChildren(...(run ? [document.createTextNode(`${t("pipe.replaying")} ${run.status} · `), runDate(run.at)] : []));
  };
  const add = (e) => {
    const level = (LINE_LEVEL.find(([, re]) => re.test(e.text)) || ["info"])[0];
    const span = h("span", { "data-step": String(e.step), "data-level": level });
    span.append(document.createTextNode(`[${e.name}] ${e.text}\n`));
    span.hidden = Boolean(filter.value) && filter.value !== String(e.step);
    lines.push(span);
    out.append(span);
    if (level === "error") diagnostic("error", span);
    if (follow.checked) out.scrollTop = out.scrollHeight;
  };
  const failedStep = (step) => diagnostic("step", lines.findLast((line) => line.getAttribute("data-step") === String(step)));
  return { box, add, failedStep, replayLabel, reset: (live) => {
    reset();
    out.setAttribute("aria-live", live ? "polite" : "off");
    box.hidden = false;
  } };
}

// The end of a run: a notice on the page, the tab title marked while the page is hidden, a desktop notice if allowed.
let pipeTitle = null;
function pipeNotice(name, status, seconds) {
  const mark = STEP_MARK[status] || "?";
  const text = `${mark} ${t("pipe.notice", { name, status: t(`pipe.s.${status}`), seconds: R.fmtDecimal(seconds, 1) })}`;
  const host = document.getElementById("toasts");
  const toast = h("div", { class: `toast toast-${status === "ok" ? "ok" : "bad"}`, role: "status" }, text);
  host.append(toast);
  setTimeout(() => toast.remove && toast.remove(), 8000);
  if (!document.hidden) return;
  if (pipeTitle === null) pipeTitle = document.title;
  document.title = `${mark} ${name} · ${pipeTitle}`;
  if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    try { new Notification(text); } catch (_) { /* a notice is a convenience */ }
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && pipeTitle !== null) { document.title = pipeTitle; pipeTitle = null; }
});

// Cancel: says it is cancelling, and shows why if the server refuses.
function cancelButton(pr, run, actions) {
  const stop = h("button", { type: "button" }, t("pipe.cancel"));
  stop.addEventListener("click", async () => {
    stop.setAttribute("disabled", "");
    stop.disabled = true;
    stop.textContent = t("pipe.cancelling");
    const failed = (e) => ({ ok: false, data: { error: netError(e) } });
    const res = await postJson("/api/pipelines/cancel", { project: pr.path, run }).catch(failed);
    if (!res.ok) actions.append(h("p", { class: "warn", role: "alert" }, `▲ ${ts(res.data.error || "")}`));
  });
  return stop;
}

// Show a run: the step marks, durations and console, polling its events until it ends. `live` is a run started from
// this page (a cancel button, the timer, a notice at the end); otherwise a past run is replayed into the console.
function followRun(pr, p, run, parts, live = true) {
  const { items, con, line, actions, idle } = parts;
  const mine = (parts.token = (parts.token || 0) + 1); // a newer follow on this card, or leaving the page, ends this one
  const current = () => parts.token === mine && parts.card?.isConnected !== false;
  if (live) actions.replaceChildren(cancelButton(pr, run, actions));
  parts.selectHistory?.(live ? null : run);
  items.forEach((li) => { li.setStatus("idle"); li.setSeconds(null); });
  // A step by its id (the pipeline may have been reordered since an old run); by its index for runs without ids.
  const itemFor = (e) => (e.id && items.find((li) => li.getAttribute("data-id") === e.id)) || items[e.step];
  con.reset(live);
  const began = Date.now();
  const runningLine = () => {
    const elapsed = fmtClock((Date.now() - began) / 1000);
    line.textContent = p.typical ? t("pipe.runningUsual", { elapsed, typical: fmtClock(p.typical) }) : t("pipe.runningFor", { elapsed });
  };
  if (live) runningLine();
  let cursor = 0; // a byte offset into the run's events file, returned by the server as `next`
  const poll = async () => {
    if (!current()) return;
    let r;
    try {
      r = await api("pipelines/events", { project: pr.path, run, after: cursor });
    } catch (_) {
      setTimeout(poll, PIPE_POLL_MS * 3); // the server may be restarting: try again later
      return;
    }
    if (!current()) return;
    cursor = r.next ?? cursor;
    for (const e of r.events) {
      if (e.kind === "line") con.add(e);
      const li = itemFor(e);
      if (e.kind === "step-start" && li) li.setStatus("running");
      if (e.kind === "step-end" && ["failed", "timeout"].includes(e.status)) con.failedStep(e.step);
      if (e.kind === "step-end" && li) {
        li.setStatus(e.status);
        li.setSeconds(e.status === "skipped" ? null : e.seconds);
      }
      if (e.kind === "run-end") {
        line.textContent = t("pipe.ended", { status: t(`pipe.s.${e.status}`), seconds: R.fmtDecimal(e.seconds, 1) });
        if (live) { pipeNotice(p.name, e.status, e.seconds); if (parts.refresh) parts.refresh(); }
      }
    }
    if (r.done) {
      if (r.error) line.textContent = `▲ ${ts(r.error)}`;
      if (live) {
        idle();
        if (r.error && parts.refresh) parts.refresh(); // an abandoned run ends here, without a run-end event
      }
      return;
    }
    if (live) runningLine();
    setTimeout(poll, PIPE_POLL_MS);
  };
  // Expose the live region before its first records arrive so AT can subscribe to it.
  if (live) setTimeout(poll, 150); else poll();
}
