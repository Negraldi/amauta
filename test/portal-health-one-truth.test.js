// 0.8.1 review round 1 (P1): one health answer. Missing instruction blocks count as needing attention on the Harness
// overview and in Today's lead, exactly like Today's Needs attention panel says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot, tree, view } from './helpers/t15w3.js';

const HS = { installed: true, version: '0.1.0', rdd_mode: 'on', telemetry: false, managed_files: 1, persona: 'neutral', components: [], hooks: [], mcp_servers: [] };
const COMPS = { total: 0, pending: 0, groups: [], runtimes: { claude: { installed: true, blocks: [], home: '/h' }, codex: { found: false } } };
const lead = (env) => tree(view(env)).find((e) => /\blead\b/.test(e.className || ''));
const routes = { '/api/harness': HS, '/api/harness/components': COMPS, '/api/skills': { groups: [] }, '/api/archify': { installed: false } };

test('the Harness overview counts missing instruction blocks as needing attention', async () => {
  const env = await boot('#/harness', routes);
  assert.match(lead(env).textContent, /1 needs attention \(instruction blocks missing\)/);
  assert.match(lead(env).className, /warn/);
});

test('Today\'s lead takes the warning tone for the same cause', async () => {
  const env = await boot('#/', { ...routes, '/api/wiki/home': { focus: { resume: [], resume_total: 0, blocked: [], blocked_total: 0 },
    activity: [], spending: { available: false }, impact: null, health: { installed: true, version: '0.1.0' } } });
  assert.match(lead(env).className, /warn/);
});
