// 0.8.1: a graph header states what exists; "0 SQL tables" and "no semantic pass, never run" are not news.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot, view } from './helpers/t15w3.js';

const repo = (over) => ({ name: 'repo', path: '/r', available: true, nodes: 3, edges: 2, synced_at: '2026-11-08T10:00:00Z',
  graph_mtime: '2026-11-08T10:00:00Z', sql_tables: 0, semantic_pending: false, semantic_at: null, ...over });
const nodes = { items: [], matched: 0, hidden: 0, total: 0 };

test('no SQL tables and no semantic run say nothing', async () => {
  const env = await boot('#/node', { '/api/graphify': { repos: [repo({})] }, '/api/graph/nodes': nodes });
  assert.match(view(env).textContent, /3 nodes, 2 edges/);
  assert.doesNotMatch(view(env).textContent, /SQL table|semantic/i);
});

test('SQL tables and a semantic run still show when they exist', async () => {
  const env = await boot('#/node', { '/api/graphify': { repos: [repo({ sql_tables: 2, semantic_at: '2026-11-01T10:00:00Z', semantic_model: 'm' })] },
    '/api/graph/nodes': nodes });
  assert.match(view(env).textContent, /2 SQL tables/);
  assert.match(view(env).textContent, /Last semantic run/);
});
