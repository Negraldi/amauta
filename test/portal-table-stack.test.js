// 0.8.1: on a phone (< 35rem) every data table turns into labelled rows, so no column hides behind a sideways scroll;
// explicit roles keep the table semantics when CSS changes the display.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boot, tree, view } from './helpers/t15w3.js';

const css = readFileSync(new URL('../python/amauta/portal/static/style.css', import.meta.url), 'utf8');

test('table cells carry their column label and the table keeps explicit roles', async () => {
  const tools = { available: true, skills: [], tools: [{ name: 'Bash', count: 3, sessions: 1, last_used: '2026-11-08T10:00:00Z' }],
    mcp_servers: [], mcp_tools: [], subagents: [] };
  const env = await boot('#/tool', { '/api/tools': tools });
  const tbl = tree(view(env)).find((e) => e.tagName === 'table');
  assert.match(tbl.className, /\bstack\b/);
  assert.equal(tbl.attrs.role, 'table');
  const cells = tree(tbl).filter((e) => e.tagName === 'td');
  assert.ok(cells.length && cells.every((td) => td.attrs.role === 'cell' && td.attrs['data-label']), 'every cell is labelled');
  assert.ok(tree(tbl).filter((e) => e.tagName === 'th').every((th) => th.attrs.role === 'columnheader'));
});

test('CSS: under 35rem a stacked table shows each cell as label and value; the header row is hidden for the Sort by select', () => {
  const block = /@media \(width < 35rem\) \{([\s\S]*?)\n\}/.exec(css);
  assert.ok(block, 'a 35rem block');
  assert.match(block[1], /table\.stack td::before \{[^}]*content: attr\(data-label\) \/ "";/);
  assert.match(block[1], /table\.stack thead \{[^}]*position: absolute;/);
});
