// 0.8.1: every list page opens with its title and a one-sentence lead (the page-head pattern), Activity tabs and Graph included.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot, tree, view } from './helpers/t15w3.js';

const lead = (env) => tree(view(env)).find((e) => /\blead\b/.test(e.className || ''));
const routes = {
  '#/session': [{ '/api/sessions': { available: true, sessions: [] } }, /Every session/],
  '#/tool': [{ '/api/tools': { available: true, skills: [], tools: [], mcp_servers: [], mcp_tools: [], subagents: [] } }, /Which skills, tools/],
  '#/node': [{ '/api/graphify': { repos: [] } }, /code graph/i],
};
for (const [hash, [routesFor, words]] of Object.entries(routes)) {
  test(`${hash} has a lead right under its title`, async () => {
    const env = await boot(hash, routesFor);
    const l = lead(env);
    assert.ok(l, 'a lead');
    assert.match(l.textContent, words);
  });
}
