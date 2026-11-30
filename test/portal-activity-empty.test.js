// 0.8.1: an Activity range with nothing in it says so once and offers a wider range; it never stacks three empty sections.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot, tick, tree, view } from './helpers/t15w3.js';

const OVERVIEW = { available: true, totals: { input: 0, output: 0, messages: 0, sessions: 0, latest: null }, daily: [], models: [], runtimes: [],
  cache_hit_ratio: null, events: 1, dropped_events: 3 };
const COSTS = { enabled: false };
const buttons = (env) => tree(view(env)).filter((e) => e.tagName === 'button').map((b) => b.textContent);

test('an empty Usage range shows one explanation with wider ranges, and the all-time telemetry line comes last', async () => {
  const env = await boot('#/usage', { '/api/overview': OVERVIEW, '/api/costs': COSTS });
  const txt = view(env).textContent;
  assert.match(txt, /Nothing recorded in the last 30 days\./);
  assert.doesNotMatch(txt, /Tokens per day|Sessions per day|Model split/);
  assert.deepEqual(buttons(env), ['Last 90 days', 'All time']);
  const last = view(env).children.at(-1);
  assert.match(last.textContent, /all time/i, 'the all-time line closes the page');
});

test('choosing a wider range changes the Range filter and redraws', async () => {
  const env = await boot('#/session', { '/api/sessions': { available: true, sessions: [] } });
  assert.match(view(env).textContent, /Nothing recorded in the last 30 days\./);
  tree(view(env)).find((e) => e.tagName === 'button' && e.textContent === 'All time').click();
  await tick();
  assert.equal(env.document.getElementById('days').value, '3650');
  assert.equal(env.document.getElementById('days').focused, true);
  assert.ok(!buttons(env).includes('All time'), 'the widest range offers nothing wider');
});

test('an empty selection names its active scope and can clear it without widening the date range', async () => {
  const env = await boot('#/usage', { '/api/overview': OVERVIEW, '/api/costs': COSTS });
  const doc = env.document;
  doc.getElementById('project').value = 'alpha';
  doc.getElementById('runtime').value = 'codex';
  doc.getElementById('runtime').listeners.change[0](); await tick();
  assert.match(view(env).textContent, /alpha.*Codex/);
  tree(view(env)).find((e) => e.tagName === 'button' && e.textContent === 'Clear project and runtime').click();
  await tick();
  assert.equal(doc.getElementById('project').value, '');
  assert.equal(doc.getElementById('runtime').value, '');
  assert.equal(doc.getElementById('days').value, '30');
  assert.equal(doc.getElementById('project').focused, true);
});

test('clearing Usage scope with folded filters focuses the visible filter summary', async () => {
  const env = await boot('#/usage', { '/api/overview': OVERVIEW, '/api/costs': COSTS });
  const doc = env.document;
  doc.getElementById('runtime').value = 'codex';
  doc.getElementById('runtime').listeners.change[0](); await tick();
  doc.getElementById('filters-fold').open = false;
  tree(view(env)).find((e) => e.tagName === 'button' && e.textContent === 'Clear runtime').click();
  await tick();
  assert.equal(doc.getElementById('filters-summary').focused, true);
  assert.equal(doc.getElementById('days').value, '30');
});

test('Tools and skills with an empty range offers the same way forward', async () => {
  const tools = { available: true, skills: [], tools: [], mcp_servers: [], mcp_tools: [], subagents: [] };
  const env = await boot('#/tool', { '/api/tools': tools });
  assert.deepEqual(buttons(env), ['Last 90 days', 'All time']);
});
