"use strict";
// Settings (#/settings): three tabs in ?tab= (Preferences, Projects and siblings, Appearance). This file holds the page shell and the
// Preferences editor: a closed list of options, preview -> confirm -> apply, with undo. Part of the portal UI split by page (plan N11); shares the globals of app.js, loaded before boot.js.

// ---- Settings editor: a closed list of options, always preview -> confirm -> apply, with undo ----------------------------------------
// Labels and help are i18n keys (resolved with t() when the page is built).
const ON_OFF = [["on", "set.on"], ["off", "set.off"]]; // one order for every switch (T14 l)
const SETTING_OPTIONS = [
  ["persona", "set.persona", [["gentleman", "set.gentleman"], ["neutral", "set.neutral"]], "set.persona.help"],
  ["review_mode", "set.review", ON_OFF, "set.review.help"],
  ["telemetry", "set.telemetry", ON_OFF, "set.telemetry.help"],
  ["privacy", "set.privacy", ON_OFF, "set.privacy.help"],
  ["checks", "set.checks", ON_OFF, "set.checks.help"],
];
const SETTING_MODULES = [
  ["sdd", "set.mod.sdd", "set.mod.sdd.help"],
  ["rea", "set.mod.rea", "set.mod.rea.help"],
  ["context7", "set.mod.context7", "set.mod.context7.help"],
  ["impeccable", "set.mod.impeccable", "set.mod.impeccable.help"],
  ["archify", "set.mod.archify", "set.mod.archify.help"],
];
const SETTING_GROUPS = [["set.group.behavior", ["persona", "review_mode"]], ["set.group.hooks", ["telemetry", "privacy", "checks"], "set.group.hooks.help"]];
const PERSONA_LABELS = Object.fromEntries(SETTING_OPTIONS[0][2]); // "now Gentleman" matches the select (plan N12h)
// The plan's lifetime in whole minutes ("valid for 5 minutes", or "1 minute").
const minutesOf = (plan) => Math.round((plan.expires_in || 300) / 60);
const valueLabel = (v) => (v === "on" ? t("common.on") : v === "off" ? t("common.off") : PERSONA_LABELS[v] ? t(PERSONA_LABELS[v]) : v);
const setDisabled = (el, on) => { if (on) el.setAttribute("disabled", ""); else el.removeAttribute("disabled"); };

async function postJson(path, body) {
  const r = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "X-Portal-Token": token, Accept: "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, data };
}

const engineRemoval = (plan) => plan?.impeccable?.engine === "would-remove" ? t("plan.engineRemoval") : "";

function planBlock(res) {
  const p = res.plan || {}, files = p.files || [], removed = p.removed || [], skipped = p.skipped || [];
  const list = (title, items) => items.length ? h("details", null, protectFocus(h("summary", null, `${title} (${fmt(items.length)})`)),
    h("ul", { class: "plain-list" }, items.map((f) => h("li", null, h("code", null, f))))) : null;
  return h("div", { class: "plan" },
    res.changes.length ? h("ul", { class: "plain-list" }, res.changes.map((c) => h("li", null, `${settingLabel(c.key)}: ${valueLabel(c.from)} → ${valueLabel(c.to)}`)))
      : h("p", null, res.repair ? t("plan.noChangesRepair") : t("plan.noChanges")),
    h("p", null, t("plan.counts", { written: fmt(files.length), removed: fmt(removed.length), kept: fmt(skipped.length) })),
    p.changed === false && (!p.codex || p.codex.changed === false) ? h("p", { class: "muted" }, t("plan.inPlace")) : null,
    p.impeccable?.engine === "would-install" ? h("p", null, t("plan.npm")) : null,
    engineRemoval(p) ? h("p", null, engineRemoval(p)) : null,
    list(t("plan.filesWritten"), files), list(t("plan.filesRemoved"), removed), list(t("plan.kept"), skipped), codexPlan(p.codex, list));
}
// The Codex part of a plan (T10): its own counts and files, or one plain sentence when no Codex home was found.
function codexPlan(c, list) {
  if (!c) return h("p", { class: "muted" }, t("plan.codexNone"));
  const files = c.files || [], removed = c.removed || [], skipped = c.skipped || [];
  const counts = { written: fmt(files.length), removed: fmt(removed.length), kept: fmt(skipped.length) };
  return h("div", null, h("p", null, t("plan.codexCounts", counts)),
    list(t("plan.codexFiles"), files), list(t("plan.codexRemoved"), removed), list(t("plan.codexKept"), skipped));
}
// What an apply or undo did on the Codex side, when Codex was a target.
const codexDone = (c) => c ? [
  h("p", null, "✓ " + t("set.codexWritten", { files: fmt((c.files || []).length), removed: fmt((c.removed || []).length) })),
  c.backup ? h("p", null, t("set.codexBackup", { id: c.backup })) : null] : [];
function settingLabel(key) {
  if (key.startsWith("module:")) return t("set.moduleN", { name: key.slice(7) });
  const labels = { persona: "set.persona", review_mode: "set.review", telemetry: "set.telemetry", privacy: "set.privacy",
    checks: "set.checks" };
  return labels[key] ? t(labels[key]) : key;
}

const settingsLanding = { class: "settings-landing", tabindex: -1 };
const settingsHeading = (key) => h("h2", settingsLanding, t(key));
function showSettingsOutput(out, result, target) {
  out.replaceChildren(result);
  if (target.isConnected === false) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView?.({ block: "start" });
}
// The shell-aware heading leads into the plan actions.
function showPlanPanel(out, titleKey, plan, valid, buttons, confirmBox, scope) {
  const title = settingsHeading(titleKey);
  showSettingsOutput(out, h("section", { class: "panel" }, title, scope ? h("p", { class: "muted" }, scope) : null,
    planBlock(plan), h("p", { class: "muted" }, valid), h("div", { class: "actions" }, ...buttons), confirmBox), title);
}

// A request that failed: the reason, what to do next and, when a new preview can help, the button for it.
function failNote(out, res, retry, announce) {
  const adv = R.settingsAdvice(res.status);
  const reason = res.data?.error ? ts(res.data.error) : t("common.requestFailed", { status: res.status });
  const advice = t(adv.key), title = settingsHeading("set.recoveryTitle");
  const note = h("div", { class: "notice warn" }, title, h("p", null, `▲ ${reason}`),
    res.data?.detail ? h("p", { class: "muted" }, h("code", null, res.data.detail)) : null,
    h("p", null, advice), adv.again ? h("button", { type: "button", onclick: retry }, t("set.previewAgain")) : null);
  showSettingsOutput(out, note, title);
  keepFocusClear(note, true);
  announce(`${reason}. ${advice}`);
}
// A question with the accent button and Go back, in the row of the thing it confirms.
function askConfirm(text, yes, onYes, onNo) {
    const ok = h("button", { type: "button", class: "primary" }, yes), no = h("button", { type: "button" }, t("common.goBack"));
    ok.addEventListener("click", onYes); no.addEventListener("click", onNo);
    const panel = h("div", { class: "confirm", role: "group", "aria-label": text }, h("p", null, text), h("div", { class: "actions" }, no, ok));
    return { panel, back: no };
}
function confirmSetting(box, trigger, text, yes, commit, plan) {
  setDisabled(trigger, true);
  const prompt = [t(text), engineRemoval(plan?.plan)].filter(Boolean).join(" ");
  const { panel, back } = askConfirm(prompt, t(yes), commit, () => {
    box.replaceChildren(); setDisabled(trigger, false); trigger.focus();
  });
  box.replaceChildren(panel);
  protectFocus(back).focus();
  keepFocusClear(panel, true);
}


function settingsAnnouncements() {
  const make = (role, live) => h("p", { class: "visually-hidden", role, "aria-live": live, "aria-atomic": "true" });
  const status = make("status", "polite"), alert = make("alert", "assertive");
  let timer, discardTimer;
  const stop = () => clearTimeout(timer);
  const warn = (text) => { clearTimeout(discardTimer); alert.textContent = text; };
  return {
    nodes: [status, alert], stop, alert: warn,
    discard(text) {
      stop(); status.textContent = ""; warn("");
      discardTimer = setTimeout(() => warn(text), 350);
    },
    progress(text) { stop(); timer = setTimeout(() => { status.textContent = text; }, 750); },
  };
}
function showBusy(out, key, announce) {
  announce.alert("");
  const text = t(key);
  out.replaceChildren(h("p", { class: "muted" }, text));
  announce.progress(text);
}
const planOutput = () => h("div", { class: "settings-out" });
const writtenNote = (d) => h("p", null, "✓ " + t("set.written", { files: fmt(d.files.length), removed: fmt(d.removed.length) }));
const backupNote = (d) => d.backup ? h("p", null, t("set.backup", { id: d.backup })) : h("p", { class: "muted" }, t("set.noBackup"));

// A preview (including a pending response and its confirmation) belongs to exactly one draft.
function previewVersion(out, announceDiscard) {
  let version = 0, active = false;
  return {
    start() { active = true; return ++version; },
    current(id) { return active && id === version; },
    clear(announce = false) {
      if (announce && active) {
        const text = t("set.previewDiscarded");
        out.replaceChildren(h("p", { class: "muted" }, text));
        announceDiscard(text);
      }
      active = false;
    },
  };
}

function optionGroup(title, items, lead) {
  return h("section", { class: "option-group" }, h("h2", null, t(title)), lead ? h("p", { class: "muted" }, t(lead)) : null, ...items);
}
async function settingsPost(action, body) {
  try { return await postJson(`/api/settings/${action}`, body); }
  catch (err) { return { ok: false, status: 0, data: { error: netError(err) } }; }
}

function restoreResult(out, result, button) {
  setDisabled(button, true);
  return () => { out.replaceChildren(result); setDisabled(button, false); button.focus(); };
}
async function preferencesTab() {
  let info = await api("settings");
  let draft = null, checking = false;
  const formBox = h("div", null), preferenceOut = planOutput(), repairOut = planOutput();
  let out = preferenceOut;
  const announce = settingsAnnouncements();
  const preview = previewVersion(preferenceOut, announce.discard);
  const marks = new Map(), controls = new Map();
  let previewBtn = null, repairBtn = null;
  const copy = (c) => ({ ...c, modules: { ...c.modules } });

  const refreshMarks = () => {
    const changes = R.settingsChanges(info.current, draft);
    for (const [key, el] of marks) { const c = changes.find((x) => x.key === key); el.textContent = c ? "◆ " + t("set.changed", { from: valueLabel(c.from) }) : ""; }
    if (previewBtn) setDisabled(previewBtn, checking || changes.length === 0);
  };
  const option = (key, id, label, choices, value, help) => {
    const mark = h("span", { class: "changed" });
    marks.set(key, mark);
    const select = h("select", { id, "aria-describedby": `${id}-help` }, choices.map(([v, l]) => h("option", { value: v, selected: v === value }, t(l))));
    select.value = value; controls.set(key, select);
    select.addEventListener("change", (e) => {
      const v = e.target.value;
      if (key.startsWith("module:")) draft.modules[key.slice(7)] = v; else draft[key] = v;
      preview.clear(true); refreshMarks();
    });
    return h("div", { class: "option" }, h("label", { for: id }, t(label)), select, h("span", { class: "current" }, t("set.now", { value: valueLabel(value) })), mark, h("p", { id: `${id}-help`, class: "option-help muted" }, t(help)));
  };
  const prefOption = (key) => {
    const [, label, choices, help] = SETTING_OPTIONS.find((o) => o[0] === key);
    return option(key, `set-${key.replace("_", "-")}`, label, choices, info.current[key], help);
  };
  const buildForm = () => {
    draft = copy(info.current);
    marks.clear(); controls.clear();
    previewBtn = protectFocus(h("button", { type: "button", disabled: true }, t("set.preview")));
    previewBtn.addEventListener("click", () => runPreview(false));
    repairBtn = protectFocus(h("button", { type: "button" }, t("set.previewRepair")));
    repairBtn.addEventListener("click", () => runPreview(true));
    formBox.replaceChildren(...[
      info.installed ? null : h("p", { class: "notice" }, t("set.notInstalled")),
      h("div", { class: "options" }, ...SETTING_GROUPS.map(([title, keys, lead]) => optionGroup(title, keys.map(prefOption), lead)),
        optionGroup("set.modules", SETTING_MODULES.map(([name, label, help]) =>
          option(`module:${name}`, `set-module-${name}`, label, ON_OFF, info.current.modules[name], help)))),
      h("div", { class: "actions preview-bar" }, previewBtn), preferenceOut,
      h("section", { class: "repair" }, h("h2", null, t("set.repairTitle")),
        h("p", { class: "muted" }, t("set.repairHelp")), h("div", { class: "actions" }, repairBtn), repairOut)].filter(Boolean));
    refreshMarks();
  };
  const busy = (key) => showBusy(out, key, announce);
  const post = (action, body) => settingsPost(action, body).finally(announce.stop);
  const fail = (res, retry) => failNote(out, res, retry, announce.alert);
  async function runPreview(repair) {
    if (checking) return;
    checking = true;
    const body = R.settingsBody(info.current, draft, repair), id = repair ? null : preview.start();
    if (repair) preview.clear();
    out.replaceChildren();
    out = repair ? repairOut : preferenceOut;
    setDisabled(previewBtn, true); setDisabled(repairBtn, true);
    busy("set.checking");
    const res = await post("preview", body);
    checking = false; setDisabled(repairBtn, false); refreshMarks();
    if (!repair && !preview.current(id)) return;
    if (!res.ok) return fail(res, () => runPreview(repair));
    showPlan(res.data, repair, id);
  }
  function showPlan(plan, repair, id) {
    const confirmBox = h("div", null);
    const apply = h("button", { type: "button", class: "primary" }, t("set.apply"));
    apply.addEventListener("click", () => {
      const commit = () => { if (repair || preview.current(id)) { preview.clear(); runApply(plan, repair); } };
      confirmSetting(confirmBox, apply, "set.applyConfirm", "set.applyYes", commit, plan);
    });
    const cancel = h("button", { type: "button" }, t("set.discard"));
    cancel.addEventListener("click", () => discardPreview(repair));
    const valid = tn("set.validFor", minutesOf(plan), { n: fmt(minutesOf(plan)) });
    showPlanPanel(out, repair ? "set.repairPreviewTitle" : "set.previewTitle", plan, valid, [apply, cancel], confirmBox, t("plan.scope"));
  }
  function discardPreview(repair) {
    const first = R.settingsChanges(info.current, draft)[0];
    preview.clear(); out.replaceChildren(); buildForm();
    (repair || !first ? repairBtn : controls.get(first.key)).focus();
  }
  async function runApply(plan, repair) {
    busy("set.applying");
    const res = await post("apply", { apply_token: plan.apply_token, confirm: true });
    if (!res.ok) return fail(res, () => runPreview(repair));
    const d = res.data;
    const undo = d.undo_available ? h("button", { type: "button" }, t("set.undo")) : null;
    const title = settingsHeading("set.applied"), result = h("section", { class: "panel", role: "status" }, title,
      writtenNote(d), backupNote(d), ...codexDone(d.codex),
      d.skipped.length ? h("p", { class: "muted" }, tn("set.keptEdited", d.skipped.length, { n: fmt(d.skipped.length) })) : null,
      d.impeccable && d.impeccable.engine === "failed" ? h("p", { class: "warn" }, "▲ " + t("set.engineFailed", { detail: d.impeccable.detail || t("set.npmFailed") })) : null,
      h("div", { class: "actions" }, undo));
    if (undo) undo.addEventListener("click", () => runUndoPreview(restoreResult(out, result, undo)));
    await reload(); showSettingsOutput(out, result, title);
  }
  async function runUndoPreview(restore) {
    busy("set.checkingUndo");
    const res = await post("undo/preview", {});
    if (!res.ok) return fail(res, () => runUndoPreview(restore));
    const plan = res.data, confirmBox = h("div", null);
    const revert = h("button", { type: "button", class: "primary" }, t("set.revert"));
    const commit = () => runUndo(plan, restore);
    revert.addEventListener("click", () => confirmSetting(confirmBox, revert, "set.undoConfirm", "set.undoYes", commit, plan));
    const cancel = h("button", { type: "button" }, t("set.discard"));
    cancel.addEventListener("click", restore);
    const valid = tn("set.undoValid", minutesOf(plan), { n: fmt(minutesOf(plan)) });
    showPlanPanel(out, "set.undoPreviewTitle", plan, valid, [revert, cancel], confirmBox);
  }
  async function runUndo(plan, restore) {
    busy("set.undoing");
    const res = await post("undo", { apply_token: plan.apply_token, confirm: true });
    if (!res.ok) return fail(res, () => runUndoPreview(restore));
    const d = res.data;
    const title = settingsHeading("set.undone"); await reload();
    showSettingsOutput(out, h("section", { class: "panel", role: "status" }, title, writtenNote(d),
      backupNote(d), ...codexDone(d.codex), h("p", { class: "muted" }, t("set.undoneNote"))), title);
  }
  async function reload() {
    try { info = await api("settings"); buildForm(); } catch (_) { /* the page keeps what it shows */ }
  }

  buildForm();
  return [h("p", { class: "muted" }, t("set.intro")), formBox, ...announce.nodes];
}

// The language choice: the same setting as the Display popover; changing it builds the page again in the new language.
const LANGUAGES = [["en", "lang.en"], ["es", "lang.es"]]; // each language is named in itself in both dictionaries
function languageSection() {
  const pick = h("select", { id: "set-lang", "aria-labelledby": "set-lang-title", "aria-describedby": "set-lang-help" }, LANGUAGES.map(([v, l]) => h("option", { value: v }, t(l))));
  pick.value = I.lang();
  pick.addEventListener("change", (e) => setLanguage(e.target.value));
  const title = h("h2", { id: "set-lang-title" }, t("chrome.language")); // the heading names the control: no second visible label
  return h("section", { class: "option-group" }, title,
    h("div", { class: "option" }, pick, h("p", { id: "set-lang-help", class: "option-help muted" }, t("set.lang.help"))));
}
async function appearanceTab() {
  const editor = await viewThemes(); // loads the themes first: the picker below lists them
  return [h("p", { class: "muted" }, t("theme.intro")), themeSection(), ...editor, languageSection()];
}

// The page: one title, the tabs (links that keep the tab in the URL) and the active tab's body, loaded inside its own panel.
const SETTINGS_BODIES = () => ({ preferences: preferencesTab, projects: projectsTab, appearance: appearanceTab });
async function viewSettings(route) {
  const current = R.settingsTab(route);
  const link = (x) => h("a", { href: R.routeHash({ kind: "settings", id: "", query: { tab: x } }), "aria-current": x === current ? "page" : false },
    t(`set.tab.${x}`));
  return [h("div", { class: "settings" }, pageHead(t("nav.settings"), t("set.lead")), h("nav", { class: "tabs", "aria-label": t("nav.tabs") }, R.SETTINGS_TABS.map(link)),
    tabPanel(t(`set.tab.${current}`), SETTINGS_BODIES()[current]))];
}
