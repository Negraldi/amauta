// 0.8.1 review round 1: keyboard focus survives a sort, live regions announce short status only, the palette's empty
// answer is announced, links inside a focus item meet 24px, and on phones controls grow to 44px.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boot, tick, tree, view } from './helpers/t15w3.js';

const css = readFileSync(new URL('../python/amauta/portal/static/style.css', import.meta.url), 'utf8');
const memo = readFileSync(new URL('../python/amauta/portal/static/page-memory.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../python/amauta/portal/static/index.html', import.meta.url), 'utf8');
const TOOLS = { available: true, skills: [], mcp_servers: [], mcp_tools: [], subagents: [],
  tools: [{ name: 'Bash', count: 3, sessions: 1, last_used: '2026-11-08T10:00:00Z' }, { name: 'Read', count: 9, sessions: 2, last_used: '2026-11-07T10:00:00Z' }] };

test('sorting a table keeps keyboard focus on the header that was used', async () => {
  const env = await boot('#/tool', { '/api/tools': TOOLS });
  const th = () => tree(view(env)).find((e) => e.tagName === 'th' && e.attrs['data-key'] === 'name');
  th().click();
  await tick(60);
  assert.equal(th().focused, true);
  assert.equal(th().attrs['aria-sort'], 'ascending', 'first text sort uses the same direction as the mobile select');
});

test('stacked tables keep semantic headers but remove them from keyboard order', async () => {
  const matchMedia = (query) => ({ matches: query === '(width < 35rem)', addEventListener() {} });
  const env = await boot('#/tool', { '/api/tools': TOOLS }, { matchMedia });
  const headers = tree(view(env)).filter((e) => e.tagName === 'th');
  assert.ok(headers.length);
  assert.ok(headers.every((th) => th.attrs.tabindex === '-1' && th.attrs.role === 'columnheader'));
});

test('changing the phone sort select restores focus to the replacement select', async () => {
  const env = await boot('#/tool', { '/api/tools': TOOLS });
  const select = () => tree(view(env)).find((e) => e.tagName === 'select' && e.className === 'sort-by');
  const before = select();
  before.value = 'count';
  before.listeners.change[0]();
  await tick();
  assert.notEqual(select(), before);
  assert.equal(select().value, 'count');
  assert.equal(select().focused, true);
  const direction = () => tree(view(env)).find((e) => e.tagName === 'button' && e.className === 'sort-direction');
  assert.match(direction().textContent, /Descending/);
  direction().click();
  await tick();
  assert.match(direction().textContent, /Ascending/);
  assert.equal(direction().focused, true);
});

test('the memory list is not inside a live region; the palette results announce their state', () => {
  assert.doesNotMatch(memo, /const mine = h\("div", \{ "aria-live"/);
  assert.match(html, /<p id="palette-status" class="visually-hidden" role="status"><\/p>/);
  assert.match(html, /<p id="palette-error"[^>]*role="alert"[^>]*aria-live="assertive"[^>]*><\/p>\s*<div id="palette-results"/);
});

test('links inside a Needs attention item get the 24px target padding; phones raise the target to 44px', () => {
  assert.match(css, /\.focus-item a \{[^}]*padding-block: 0\.1875rem;/);
  const phone = /@media \(max-width: 560px\) \{([\s\S]*?)\n\}/.exec(css)[1];
  assert.match(phone, /:root \{ --hit: 2\.75rem; \}/);
});
