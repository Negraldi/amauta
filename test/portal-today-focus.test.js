// 0.8.1 Today: "Needs attention" and "Resume work" share the first viewport, right under the page head, on every width.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boot, tree, view, ES } from './helpers/t15w3.js';

const css = readFileSync(new URL('../python/amauta/portal/static/style.css', import.meta.url), 'utf8');
const FOCUS = {
  resume: [{ project: 'repo', last: '2026-11-08T10:00:00Z', session: { id: 's1', title: 'repo · Fix the build' },
    next: { feature: 'repo/feat', feature_title: 'feat', title: 'T2 Open thing', task: 2, done: 2, total: 3, blocked: false } }],
  resume_total: 1,
  blocked: [{ project: 'repo', feature: 'repo/new', feature_title: 'new', title: 'N1 Waiting on access', task: 1 }], blocked_total: 3,
};
const home = (focus) => ({ focus, activity: [], activity_cut: false, spending: { available: false }, impact: null, health: { installed: false } });
const PIPES = { available: true, projects: [{ name: 'repo', path: '/r', trusted: true, pipelines: [
  { id: 'weekly', name: 'Weekly report', steps: [], last: { status: 'failed', started: '2026-11-08T09:00:00Z' }, schedules: [] },
  { id: 'nightly', name: 'Nightly', steps: [], last: { status: 'ok', started: '2026-11-08T09:00:00Z' }, schedules: [{ at: '02:00', state: 'missed' }] },
  { id: 'fine', name: 'Fine', steps: [], last: { status: 'ok', started: '2026-11-08T09:00:00Z' }, schedules: [] }] }] };
const cls = (e) => e.className || '';
const panel = (env, name) => tree(view(env)).find((e) => e.tagName === 'section' && cls(e).includes(`focus-${name}`));
const hrefs = (el) => tree(el).filter((e) => e.tagName === 'a').map((a) => a.attrs.href);

test('the focus comes right after the page head, before the feed and the rail', async () => {
  const env = await boot('#/', { '/api/wiki/home': home(FOCUS), '/api/pipelines': PIPES });
  const top = view(env).children.filter((e) => !/crumbs/.test(cls(e)));
  assert.deepEqual(top.slice(0, 2).map(cls), ['page-head today-head', 'focus']);
  assert.ok(panel(env, 'attention') && panel(env, 'resume'));
  assert.match(css, /\.focus \{[^}]*display: grid;/);
});

test('Needs attention names each failed run, missed schedule and blocked task, with a link to act on it', async () => {
  const env = await boot('#/', { '/api/wiki/home': home(FOCUS), '/api/pipelines': PIPES });
  const p = panel(env, 'attention');
  assert.match(p.textContent, /Needs attention/);
  assert.match(p.textContent, /Weekly report \(repo\): the last run failed/);
  assert.equal(p.children.find((e) => e.tagName === 'ul').children.length, 1, 'lead with one exception and disclose the rest');
  assert.match(p.textContent, /Nightly \(repo\): a scheduled run did not happen/);
  assert.match(p.textContent, /Blocked: N1 Waiting on access/);
  assert.match(p.textContent, /2 more blocked tasks/);
  const extra = tree(p).find((e) => e.tagName === 'details');
  assert.ok(extra, 'dense alerts keep resume within reach behind a disclosure');
  assert.equal(extra.attrs.open, undefined);
  assert.match(extra.textContent, /Blocked: N1 Waiting on access/);
  assert.doesNotMatch(p.textContent, /Fine/);
  const pipeline = tree(p).filter((e) => e.tagName === 'a' && e.attrs.href.startsWith('#/pipelines?pipe='));
  assert.equal(pipeline.length, 2);
  assert.notEqual(pipeline[0].attrs.href, pipeline[1].attrs.href);
  assert.ok(hrefs(p).includes('#/feature/repo%2Fnew?task=1'));
});

test('Resume work names the project, its next open task with progress and its newest session', async () => {
  const env = await boot('#/', { '/api/wiki/home': home(FOCUS), '/api/pipelines': PIPES });
  const p = panel(env, 'resume');
  assert.match(p.textContent, /Resume work/);
  assert.match(p.textContent, /Next: T2 Open thing/);
  assert.ok(p.textContent.indexOf('Next: T2 Open thing') < p.textContent.indexOf('repo'), 'the action precedes supporting context');
  assert.match(p.textContent, /2 of 3 tasks done/);
  assert.match(p.textContent, /Fix the build/);
  const links = hrefs(p);
  assert.ok(links.includes('#/project/repo'));
  assert.ok(links.includes('#/feature/repo%2Ffeat?task=2'));
  assert.ok(links.some((h) => h.startsWith('#/session/')));
});

test('when projects share a task title, each resume action names its project inline', async () => {
  const first = FOCUS.resume[0];
  const other = { ...first, project: 'beacon', next: { ...first.next, feature: 'beacon/feat' } };
  const env = await boot('#/', { '/api/wiki/home': home({ ...FOCUS, resume: [first, other], resume_total: 2 }) });
  const actions = tree(panel(env, 'resume')).filter((e) => e.className === 'focus-next');
  assert.deepEqual(hrefs(actions[1]), ['#/feature/beacon%2Ffeat?task=2']);
  assert.match(actions[1].textContent, /^beacon: T2 Open thing/);
  const second = tree(actions[1]).find((e) => e.tagName === 'a');
  assert.equal(second.attrs['aria-label'], 'beacon: T2 Open thing');
  env.__ctx.innerHeight = 500;
  second.getBoundingClientRect = () => ({ top: 430, bottom: 497 });
  env.window.scrollBy = (x, y) => { second.scrollBy = [x, y]; };
  for (const focused of second.listeners.focus ?? []) focused();
  assert.deepEqual(second.scrollBy, [0, 3], 'leave room below the last line for its focus outline');
  assert.match(actions[0].textContent, /^repo: T2 Open thing/);
});

test('pipeline alerts identify an exact project and card in a multi-pipeline list', async () => {
  const homeEnv = await boot('#/', { '/api/wiki/home': home(FOCUS), '/api/pipelines': PIPES });
  const alert = hrefs(panel(homeEnv, 'attention')).find((x) => x.startsWith('#/pipelines?pipe='));
  assert.ok(alert);
  const dest = await boot(alert, { '/api/pipelines': PIPES });
  const targets = tree(view(dest)).filter((e) => e.className === 'pipe-target');
  assert.equal(targets.length, 1);
  assert.equal(targets[0].textContent, 'repo · Weekly report');
  assert.equal(targets[0].attrs.tabindex, '-1');
  const check = tree(view(dest)).find((e) => e.tagName === 'button' && e.textContent === 'Check');
  check.getBoundingClientRect = () => ({ top: 43, bottom: 87 });
  dest.document.querySelector = () => ({ getBoundingClientRect: () => ({ bottom: 61 }) });
  dest.__ctx.innerHeight = 500;
  let scroll;
  dest.window.scrollBy = (x, y) => { scroll = [x, y]; };
  for (const focused of check.listeners.focus ?? []) focused();
  assert.deepEqual(scroll, [0, -24], 'reverse Tab clears the sticky header and leaves a margin for the ring');
});

test('a feature task deep link has a focusable row and a jump to the complete task list', async () => {
  const env = await boot('#/feature/repo%2Ffeat?task=2', { '/api/wiki/page': {
    kind: 'feature', id: 'repo/feat', title: 'Feature', meta: [], links: [], backlinks: [], progress: { done: 1, total: 2 },
    sections: [{ heading: 'Tasks', items: [{ label: 'First', value: 'done' }, { label: 'Second', value: 'pending' }] }],
  } });
  const root = env.document.getElementById('view');
  const target = tree(root).find((e) => e.attrs.id === 'feature-task-2');
  assert.equal(target.attrs.tabindex, '-1');
  assert.match(target.textContent, /Second/);
  assert.ok(hrefs(root).includes('#/feature/repo%2Ffeat?task=all'));
});

test('with nothing to show, each panel says what it checked and how items get there, in Spanish too', async () => {
  const none = { resume: [], resume_total: 0, blocked: [], blocked_total: 0 };
  const env = await boot('#/', { '/api/wiki/home': home(none), '/api/pipelines': { available: true, projects: [] } });
  assert.match(panel(env, 'attention').textContent, /No failed runs, missed schedules or blocked ODD tasks\./);
  assert.match(panel(env, 'resume').textContent, /Projects with recent sessions or open ODD tasks appear here\./);
  const es = await boot('#/', { '/api/wiki/home': home(none), '/api/pipelines': { available: true, projects: [] } }, ES);
  assert.match(panel(es, 'attention').textContent, /Requiere atención/);
  assert.match(panel(es, 'resume').textContent, /Retomar trabajo/);
});

test('an older server without focus data still shows both panels, and a pipelines failure is named in Needs attention', async () => {
  const env = await boot('#/', { '/api/wiki/home': home(undefined), '/api/pipelines': { __status: 500, error: 'boom' } });
  assert.ok(panel(env, 'resume'));
  assert.match(panel(env, 'attention').textContent, /could not be loaded/i);
});

test('a runtime with amauta installed but no instruction blocks needs attention, with a link to the overview', async () => {
  const comps = { total: 0, pending: 0, groups: [], runtimes: { claude: { installed: true, blocks: [] }, codex: { found: false } } };
  const env = await boot('#/', { '/api/wiki/home': home(FOCUS), '/api/pipelines': PIPES, '/api/harness/components': comps });
  const p = panel(env, 'attention');
  assert.match(p.textContent, /Claude Code: amauta is installed but its instruction blocks are missing\./);
  assert.ok(hrefs(p).includes('#/harness'));
});

test('an install without the pipelines extra (404) is not a failure: nothing needs attention', async () => {
  const none = { resume: [], resume_total: 0, blocked: [], blocked_total: 0 };
  const env = await boot('#/', { '/api/wiki/home': home(none) });
  assert.match(panel(env, 'attention').textContent, /No failed runs/);
  assert.doesNotMatch(view(env).textContent, /could not be loaded/i);
});
