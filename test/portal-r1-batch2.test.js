// 0.8.1 review round 1, second batch: an empty spending window is not a table of zeros, phones sort with one labelled
// select instead of a header strip, Activity is one titled hub, an unknown address highlights nothing, the Today clock
// says what it measures, the settings Preview bar stays in reach, and a diagram outline never skips a heading level.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boot, tree, view } from './helpers/t15w3.js';

const css = readFileSync(new URL('../python/amauta/portal/static/style.css', import.meta.url), 'utf8');
const pages = readFileSync(new URL('../python/amauta/portal/static/style-pages.css', import.meta.url), 'utf8');
const layout = readFileSync(new URL('../python/amauta/portal/static/diagram-layout.js', import.meta.url), 'utf8');
const ZERO = { input: 0, output: 0, cache_read: 0, cache_write: 0 };
const home = (spending) => ({ focus: { resume: [], resume_total: 0, blocked: [], blocked_total: 0 }, activity: [], spending, impact: null,
  health: { installed: false } });
const TOOLS = { available: true, skills: [], mcp_servers: [], mcp_tools: [], subagents: [],
  tools: [{ name: 'Bash', count: 3, sessions: 1, last_used: '2026-11-08T10:00:00Z' }] };

test('a spending rail with nothing in either window says so once, with a way to Activity', async () => {
  const env = await boot('#/', { '/api/wiki/home': home({ available: true, windows: [{ days: 7, ...ZERO }, { days: 30, ...ZERO }],
    cache_hit_ratio: null, top_models: [], runtimes: [] }) });
  const rail = tree(view(env)).find((e) => e.tagName === 'aside');
  assert.match(rail.textContent, /No tokens in the last 30 days\./);
  assert.ok(!tree(rail).some((e) => e.tagName === 'table'));
  assert.ok(tree(rail).some((e) => e.tagName === 'a' && e.attrs.href === '#/usage'));
});

test('a data table comes with a labelled Sort by select for phones; CSS shows it only there and hides the header strip', async () => {
  const env = await boot('#/tool', { '/api/tools': TOOLS });
  const sel = tree(view(env)).find((e) => e.tagName === 'select' && /\bsort-by\b/.test(e.className));
  assert.ok(sel, 'a sort select');
  assert.deepEqual(sel.children.map((o) => o.textContent), ['Name', 'Calls', 'Sessions', 'Last used']);
  const phone = /@media \(width < 35rem\) \{([\s\S]*?)\n\}/.exec(css)[1];
  assert.match(phone, /\.sort-by-row \{ display: flex;/);
  assert.match(phone, /table\.stack thead \{[^}]*clip-path: inset\(50%\);/);
  assert.match(css, /\n\.sort-by-row \{ display: none;/);
});

test('Activity is one hub: its three tabs share the title Activity', async () => {
  for (const [hash, routes] of [['#/tool', { '/api/tools': TOOLS }], ['#/session', { '/api/sessions': { available: true, sessions: [] } }]]) {
    const env = await boot(hash, routes);
    assert.equal(tree(view(env)).find((e) => e.tagName === 'h1').textContent, 'Activity', hash);
  }
});

test('an unknown address highlights no sidebar entry', async () => {
  const env = await boot('#/nonexistent/zz');
  const nav = env.document.getElementById('nav');
  assert.ok(!tree(nav).some((e) => e.attrs && e.attrs['aria-current'] === 'page'));
});

test('Today\'s clock names what it measures', async () => {
  const day = { day: '2026-11-08', items: [{ kind: 'memory', id: 'm', title: 'm', ts: '2026-11-08T10:00:00Z', what: 'memory saved' }] };
  const env = await boot('#/', { '/api/wiki/home': { ...home({ available: false }), activity: [day] } });
  const today = view(env).textContent;
  assert.match(today, /Latest activity 2026-11-08/);
  assert.ok(today.indexOf('Resume work') < today.indexOf('Latest activity'), 'operational context follows the two priorities');
});

test('the settings Preview bar sticks to the bottom of the window; an outline heading is h3', () => {
  assert.match(pages, /\.settings \.actions\.preview-bar \{[^}]*position: sticky;[^}]*bottom: 0;[^}]*z-index: var\(--z-dropdown\)/);
  assert.match(layout, /h\("h3", null, outlineText\(g\.title\)\)/);
});
