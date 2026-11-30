import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import path from 'node:path';
import { makeEnv } from './helpers/fakedom.js';
import { runPortal, STATIC } from './helpers/portalboot.js';

const read = (f) => readFile(path.join(STATIC, f), 'utf8');
const XSS = '<img src=x onerror=alert(1)>';
const tick = (ms = 40) => new Promise((r) => setTimeout(r, ms));
const tree = (el) => { const all = []; el.walk((e) => all.push(e)); return all; };
const plain = (x) => JSON.parse(JSON.stringify(x));
const rctx = {};
vm.runInNewContext(await read('wikiroute.js'), rctx);
const R = rctx.AmautaRoute;

const CURRENT = { persona: 'gentleman', review_mode: 'off', telemetry: 'on', privacy: 'on', checks: 'on', modules: { sdd: 'off', rea: 'off', context7: 'off', impeccable: 'off', archify: 'off' } };
const draftOf = (over = {}) => ({ ...CURRENT, ...over, modules: { ...CURRENT.modules, ...(over.modules || {}) } });

test('settingsChanges and settingsBody describe only what differs, from the closed list', () => {
  assert.deepEqual(plain(R.settingsChanges(CURRENT, draftOf())), []);
  const d = draftOf({ persona: 'neutral', telemetry: 'off', modules: { sdd: 'on' } });
  assert.deepEqual(plain(R.settingsChanges(CURRENT, d)).map((c) => [c.key, c.from, c.to]), [['persona', 'gentleman', 'neutral'], ['telemetry', 'on', 'off'], ['module:sdd', 'off', 'on']]);
  assert.deepEqual(plain(R.settingsBody(CURRENT, d)), { persona: 'neutral', telemetry: 'off', modules: { sdd: 'on' } });
  assert.deepEqual(plain(R.settingsBody(CURRENT, draftOf(), true)), { repair: true });
  assert.deepEqual(plain(R.settingsBody(CURRENT, draftOf({ review_mode: 'on' }))), { review_mode: 'on' });
});

test('settingsAdvice tells the person what to do next and whether to preview again', () => {
  assert.equal(R.settingsAdvice(409).again, true);
  assert.equal(R.settingsAdvice(400).again, true);
  assert.match(R.settingsAdvice(403).text, /Reload/);
  assert.match(R.settingsAdvice(502).text, /amauta status/);
  assert.equal(R.settingsAdvice(502).again, false);
  assert.ok(R.settingsAdvice(500).text.length > 10);
});

// ---- the page ----------------------------------------------------------------------------------------------
const SETTINGS = { installed: true, current: CURRENT, allowed: { persona: ['gentleman', 'neutral'], review_mode: ['on', 'off'], telemetry: ['on', 'off'], modules: ['sdd', 'rea', 'context7', 'impeccable', 'archify'], module_values: ['on', 'off'] }, undo: { available: false, backup: null, ts: null } };
const PLAN = { changes: [{ key: 'persona', from: 'gentleman', to: 'neutral' }, { key: 'module:sdd', from: 'off', to: 'on' }], repair: false,
  plan: { changed: true, files: ['output-styles/gentleman.md', 'settings.json', XSS], removed: ['skills/old/SKILL.md'], skipped: ['skills/mine/SKILL.md'], state_changes: {} }, apply_token: 'TOK-1', expires_in: 300 };

async function boot(over = {}) {
  const posts = [];
  const respond = (path, fn) => async (opts) => { posts.push({ path, headers: opts.headers, body: opts.body ? JSON.parse(opts.body) : null, method: opts.method }); return fn(opts); };
  const routes = {
    '/api/settings': async () => SETTINGS,
    '/api/settings/preview': respond('preview', () => PLAN),
    '/api/settings/apply': respond('apply', () => ({ ok: true, backup: '20261016T101500Z', changed: true, files: ['settings.json'], removed: [], skipped: [], state_changes: {}, undo_available: true })),
    '/api/settings/undo/preview': respond('undo-preview', () => ({ changes: [{ key: 'persona', from: 'neutral', to: 'gentleman' }], repair: false, plan: { changed: true, files: ['settings.json'], removed: [], skipped: [], state_changes: {} }, apply_token: 'UNDO-1', expires_in: 300 })),
    '/api/settings/undo': respond('undo', () => ({ ok: true, backup: '20261016T103000Z', changed: true, files: ['settings.json', 'output-styles/gentleman.md'], removed: [], skipped: [], state_changes: {}, undo_available: false })),
    '/api/wiki/recent': { items: [] }, '/api/overview': { available: false },
    ...over,
  };
  const env = makeEnv(routes);
  env.location.hash = '#/settings';
  await runPortal(env, { DOMParser: class {}, queueMicrotask });
  await tick();
  return { env, posts };
}
const view = (env) => env.document.getElementById('view');
const button = (env, label) => tree(view(env)).find((e) => e.tagName === 'button' && e.textContent === label);
const field = (env, id) => tree(view(env)).find((e) => e.attrs.id === id);
const choose = (env, id, value) => { const f = field(env, id); f.value = value; for (const fn of f.listeners.change ?? []) fn({ target: f }); };

test('the page lists every option of the closed list with its current value and a consequence line', async () => {
  const { env } = await boot();
  const v = view(env);
  assert.match(v.textContent, /Persona/);
  assert.match(v.textContent, /Review mode/);
  assert.match(v.textContent, /Telemetry/);
  for (const m of ['sdd', 'rea', 'context7', 'impeccable', 'archify']) assert.ok(field(env, `set-module-${m}`), m);
  assert.equal(field(env, 'set-persona').value, 'gentleman');
  assert.equal(field(env, 'set-telemetry').value, 'on');
  assert.deepEqual(tree(field(env, 'set-persona')).filter((e) => e.tagName === 'option').map((o) => o.getAttribute('value')), ['gentleman', 'neutral']);
  assert.ok(tree(v).filter((e) => /option-help/.test(e.className)).every((e) => e.textContent.length > 20));
  assert.equal(tree(v).filter((e) => e.tagName === 'textarea' || (e.tagName === 'input' && e.attrs.type === 'text')).length, 0, 'no free-form fields');
  assert.equal(button(env, 'Preview changes').attrs.disabled, '', 'nothing to preview yet');
  assert.ok(button(env, 'Preview repair'));
  assert.ok(!button(env, 'Apply changes'));
});

test('changing an option marks it with words and a symbol (not color alone) and enables the preview', async () => {
  const { env } = await boot();
  choose(env, 'set-persona', 'neutral');
  assert.match(view(env).textContent, /◆ changed, was Gentleman/);
  assert.equal(button(env, 'Preview changes').attrs.disabled, undefined);
  choose(env, 'set-persona', 'gentleman');
  assert.doesNotMatch(view(env).textContent, /changed, was/);
  assert.equal(button(env, 'Preview changes').attrs.disabled, '');
});

test('Preview changes posts only the changed keys with the token and a JSON content type, then shows the plan as text', async () => {
  const { env, posts } = await boot();
  choose(env, 'set-persona', 'neutral');
  choose(env, 'set-module-sdd', 'on');
  button(env, 'Preview changes').click();
  await tick();
  assert.equal(posts.length, 1);
  assert.equal(posts[0].method, 'POST');
  assert.equal(posts[0].headers['X-Portal-Token'], 'TOKEN-123');
  assert.equal(posts[0].headers['Content-Type'], 'application/json');
  assert.deepEqual(posts[0].body, { persona: 'neutral', modules: { sdd: 'on' } });
  const v = view(env);
  assert.match(v.textContent, /Persona: Gentleman → Neutral/);
  assert.match(v.textContent, /managed files that need to be brought up to date\. It writes nothing\./);
  const repair = tree(v).find((e) => e.className === 'repair');
  assert.ok(repair);
  assert.ok(v.textContent.indexOf('The preview includes') < v.textContent.indexOf(repair.textContent));
  assert.match(v.textContent, /Module sdd: off → on/);
  assert.match(v.textContent, /Files to create or change: 3\. Removed: 1\. Kept because you edited them: 1\./); // 0.8.1: only changed files count
  assert.match(v.textContent, /settings\.json/);
  assert.ok(tree(v).some((e) => e.textContent === XSS), 'a hostile file name is text');
  assert.equal(tree(v).filter((e) => e.tagName === 'img').length, 0);
  assert.ok(button(env, 'Apply changes'));
  const title = tree(v).find((e) => e.textContent === 'Preview: what would change' && e.tagName === 'h2');
  assert.equal(title.className, 'settings-landing');
  assert.equal(title.focused, true);
});

test('Apply needs a second, explicit confirmation, then posts the one-time token and shows the backup with an Undo button', async () => {
  const { env, posts } = await boot();
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click();
  await tick();
  button(env, 'Apply changes').click();
  await tick();
  assert.equal(posts.filter((p) => p.path === 'apply').length, 0, 'the first click only asks');
  assert.match(view(env).textContent, /Apply makes a backup/);
  assert.match(view(env).textContent, /Repairs to missing files or links stay in place/);
  assert.equal(button(env, 'Go back').focused, true, 'focus moves to the safe choice in the confirmation');
  button(env, 'Yes, apply now').click();
  await tick();
  const apply = posts.find((p) => p.path === 'apply');
  assert.deepEqual(apply.body, { apply_token: 'TOK-1', confirm: true });
  assert.match(view(env).textContent, /Applied\./);
  assert.ok(tree(view(env)).some((e) => e.tagName === 'h2' && e.textContent === 'Applied.' && e.focused));
  assert.match(view(env).textContent, /Backup: 20261016T101500Z/);
  assert.ok(button(env, 'Undo this change'));
});

test('confirmed Apply waits for the refreshed form before focusing the result', async () => {
  let refresh, reads = 0;
  const { env } = await boot({ '/api/settings': () => ++reads === 1 ? SETTINGS : new Promise((resolve) => { refresh = resolve; }) });
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Yes, apply now').click(); await tick();
  const applied = () => tree(view(env)).find((e) => e.tagName === 'h2' && e.textContent === 'Applied.');
  assert.ok(!applied()?.focused, 'rebuilding the form would detach freshly focused content');
  refresh(SETTINGS); await tick();
  assert.equal(applied().focused, true);
});

test('Undo previews what reverting changes, asks for confirmation, then posts the undo token', async () => {
  const { env, posts } = await boot();
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Yes, apply now').click(); await tick();
  button(env, 'Undo this change').click(); await tick();
  assert.equal(posts.filter((p) => p.path === 'undo-preview').length, 1);
  assert.deepEqual(posts.find((p) => p.path === 'undo-preview').body, {});
  assert.equal(posts.filter((p) => p.path === 'undo').length, 0, 'a preview alone changes nothing');
  assert.match(view(env).textContent, /Persona: Neutral → Gentleman/);
  assert.match(view(env).textContent, /re-runs the installer/);
  assert.ok(tree(view(env)).some((e) => e.tagName === 'h2' && e.className === 'settings-landing' && e.focused));
  button(env, 'Revert these changes').click(); await tick();
  assert.equal(posts.filter((p) => p.path === 'undo').length, 0, 'the first click only asks');
  button(env, 'Yes, undo').click(); await tick();
  assert.deepEqual(posts.find((p) => p.path === 'undo').body, { apply_token: 'UNDO-1', confirm: true });
  assert.match(view(env).textContent, /Undone\./);
  assert.ok(tree(view(env)).some((e) => e.tagName === 'h2' && e.textContent === 'Undone.' && e.focused));
  assert.match(view(env).textContent, /Backup: 20261016T103000Z/);
  assert.doesNotMatch(view(env).textContent, /Restored \d+ file/);
});

test('discarding an Undo preview restores the applied result and focus to Undo', async () => {
  const { env, posts } = await boot();
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click();
  button(env, 'Yes, apply now').click(); await tick();
  button(env, 'Undo this change').click(); await tick();
  button(env, 'Discard preview').click();
  assert.match(view(env).textContent, /Applied\./);
  const undo = button(env, 'Undo this change');
  assert.equal(undo.focused, true);
  assert.equal(undo.attrs.disabled, undefined);
  assert.equal(posts.filter((p) => p.path === 'undo').length, 0);
  undo.click(); await tick();
  assert.equal(posts.filter((p) => p.path === 'undo-preview').length, 2);
});

for (const trigger of ['Preview changes', 'Preview repair']) test(`editing after ${trigger} invalidates even an open confirmation`, async () => {
  const { env, posts } = await boot();
  const status = tree(view(env)).find((e) => e.attrs['aria-live'] === 'polite');
  assert.equal(status.textContent, '');
  choose(env, 'set-telemetry', 'off');
  button(env, trigger).click(); await tick();
  assert.equal(status.textContent, '', 'short requests do not enqueue obsolete progress');
  button(env, 'Apply changes').click();
  const staleConfirm = button(env, 'Yes, apply now');
  choose(env, 'set-telemetry', 'on');
  assert.ok(!button(env, 'Yes, apply now'));
  assert.ok(tree(view(env)).includes(status));
  assert.equal(status.textContent, '', 'discard must not share the pending progress channel');
  const alert = tree(view(env)).find((e) => e.attrs['aria-live'] === 'assertive');
  await new Promise((resolve) => setTimeout(resolve, 400));
  assert.match(alert.textContent, /Preview discarded/);
  staleConfirm.click(); await tick();
  assert.equal(posts.filter((p) => p.path === 'apply').length, 0);
});

test('a pending preview announces progress if it has not settled', async () => {
  let complete;
  const { env } = await boot({ '/api/settings/preview': () => new Promise((resolve) => { complete = resolve; }) });
  const status = tree(view(env)).find((e) => e.attrs['aria-live'] === 'polite');
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click();
  assert.equal(status.textContent, '');
  await new Promise((resolve) => setTimeout(resolve, 800));
  assert.match(status.textContent, /Checking/);
  complete(PLAN); await tick();
});

for (const trigger of ['Preview changes', 'Preview repair']) test(`${trigger} resolving after a draft edit stays discarded`, async () => {
  let complete;
  const { env } = await boot({ '/api/settings/preview': () => new Promise((resolve) => { complete = resolve; }) });
  choose(env, 'set-telemetry', 'off');
  button(env, trigger).click();
  choose(env, 'set-persona', 'neutral');
  complete(PLAN); await tick();
  assert.ok(!button(env, 'Apply changes'));
  assert.equal(button(env, 'Preview changes').attrs.disabled, undefined);
});

test('Cancel on the confirmation sends nothing', async () => {
  const { env, posts } = await boot();
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Go back').click(); await tick();
  assert.equal(posts.filter((p) => p.path === 'apply').length, 0);
  assert.equal(button(env, 'Apply changes').focused, true, 'cancel returns focus to the initiating action');
});

test('Preview repair posts repair:true with no value changes and discloses pending preferences', async () => {
  const { env, posts } = await boot();
  const repair = tree(view(env)).find((e) => e.className === 'repair');
  assert.match(repair.textContent, /preview also includes any unsaved preference changes/);
  button(env, 'Preview repair').click(); await tick();
  assert.deepEqual(posts[0].body, { repair: true });
  assert.ok(button(env, 'Preview repair').listeners.focus?.length, 'post-Undo Tab needs room for the repair ring');
});

test('a stale preview (409) says what happened, what to do, and offers a fresh preview; the error is announced', async () => {
  const { env } = await boot({ '/api/settings/apply': async () => ({ __status: 409, error: 'settings changed since the preview, preview again' }) });
  const announcer = tree(view(env)).find((e) => e.attrs['aria-live'] === 'assertive');
  assert.ok(announcer, 'the error live region exists before a request');
  assert.equal(announcer.textContent, '');
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Yes, apply now').click(); await tick();
  const v = view(env);
  assert.match(v.textContent, /settings changed since the preview/);
  assert.match(v.textContent, /Preview again to see the current plan/);
  const heading = tree(v).find((e) => e.className.includes('settings-landing') && e.focused);
  assert.equal(heading.tagName, 'h2');
  assert.equal(heading.textContent, 'Settings recovery');
  assert.ok(tree(v).includes(announcer), 'the error live region is not reinserted');
  assert.match(announcer.textContent, /settings changed since the preview.*Preview again/);
  assert.ok(tree(v).filter((e) => e.className === 'settings-out').every((e) => !e.attrs['aria-live']));
  assert.ok(button(env, 'Preview again'));
  assert.ok(button(env, 'Preview changes').listeners.focus?.length, 'reverse Tab needs shell clearance');
});

test('a Codex-only repair still shows changes, and a stale confirmation retries as repair', async () => {
  const requests = [];
  const { env } = await boot({
    '/api/settings/preview': async ({ body }) => {
      const { repair } = JSON.parse(body);
      requests.push(repair);
      return { ...PLAN, repair, changes: [], plan: { changed: false, codex: { changed: true, files: ['skills/example'] } } };
    },
    '/api/settings/apply': async () => ({ __status: 409 }),
  });
  button(env, 'Preview repair').click(); await tick();
  assert.doesNotMatch(view(env).textContent, /applying changes nothing/);
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Yes, apply now').click(); await tick();
  button(env, 'Preview again').click(); await tick();
  assert.deepEqual(requests, [true, true]);
  assert.ok(tree(view(env)).some((e) => e.textContent === 'Repair preview' && e.focused));
});

test('engine removal warns before confirmation that Undo cannot restore added files', async () => {
  const plan = { ...PLAN, plan: { ...PLAN.plan, impeccable: { engine: 'would-remove' } } };
  const { env } = await boot({ '/api/settings/preview': async () => plan });
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  assert.match(view(env).textContent, /Reinstalling the engine will not recover files you added/);
  button(env, 'Apply changes').click(); await tick();
  const confirmation = tree(view(env)).find((el) => el.attrs.role === 'group' && el.className === 'confirm');
  assert.match(confirmation.textContent, /Reinstalling the engine will not recover files you added/);
});

test('without an install the page says so, and no DOM node gets raw HTML', async () => {
  const { env } = await boot({ '/api/settings': async () => ({ ...SETTINGS, installed: false }) });
  assert.match(view(env).textContent, /not installed yet/);
  assert.ok(tree(view(env)).every((e) => Object.keys(e.attrs).every((k) => !k.startsWith('on'))));
});

test('the privacy hook and the checks are switches like telemetry (plan D14)', () => {
  const d = { ...CURRENT, modules: { ...CURRENT.modules }, privacy: 'off', checks: 'off' };
  assert.deepEqual(plain(R.settingsChanges(CURRENT, d)).map((c) => [c.key, c.from, c.to]), [['privacy', 'on', 'off'], ['checks', 'on', 'off']]);
  assert.deepEqual(plain(R.settingsBody(CURRENT, d, false)), { privacy: 'off', checks: 'off' });
});

// ---- the Codex target (T10) ----------------------------------------------------------------------------------
const CODEX_PLAN = { ...PLAN, plan: { ...PLAN.plan, codex: { changed: true, files: ['AGENTS.md', 'hooks.json'], removed: [], skipped: [] } } };

test('the preview shows the Codex changes when Codex is a target, and says so plainly when it is not', async () => {
  const withCodex = await boot({ '/api/settings/preview': async () => CODEX_PLAN });
  choose(withCodex.env, 'set-persona', 'neutral');
  button(withCodex.env, 'Preview changes').click(); await tick();
  assert.match(view(withCodex.env).textContent, /Codex: files to create or change: 2\. To remove: 0\. To keep because you edited them: 0\./);
  assert.match(view(withCodex.env).textContent, /AGENTS\.md/);
  const without = await boot();
  choose(without.env, 'set-persona', 'neutral');
  button(without.env, 'Preview changes').click(); await tick();
  assert.match(view(without.env).textContent, /No Codex home was found, so this change reaches Claude Code only\./);
});

test('after apply the Codex files and backup are listed next to the Claude ones', async () => {
  const applied = { ok: true, backup: '20261016T101500Z', changed: true, files: ['settings.json'], removed: [], skipped: [], state_changes: {}, undo_available: true,
    codex: { changed: true, files: ['AGENTS.md'], removed: [], backup: '20261016T101500Z-001' } };
  const { env } = await boot({ '/api/settings/preview': async () => CODEX_PLAN, '/api/settings/apply': async () => applied });
  choose(env, 'set-persona', 'neutral');
  button(env, 'Preview changes').click(); await tick();
  button(env, 'Apply changes').click(); await tick();
  button(env, 'Yes, apply now').click(); await tick();
  assert.match(view(env).textContent, /Codex: files written: 1\. Removed: 0\./);
  assert.match(view(env).textContent, /Codex backup: 20261016T101500Z-001/);
});
