// 0.8.1 review round 1, fourth batch: help where the question arises (a Guide link in each hub's head) and an unknown
// address offers search as well as Today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot, tree, view } from './helpers/t15w3.js';

test('hub pages link to the Guide page that explains them', async () => {
  for (const [hash, routes, slug] of [['#/project', { '/api/projects': { projects: [{ name: 'repo', path: '/r', origin: ['cli'], odd: { features: 0, done: 0, total: 0, percent: 0 },
      sessions: 0, last: null, memories: 0, graph: { mirrored: false } }], folders: [], siblings: [] } }, 'odd'],
    ['#/memory', { '/api/memories': { available: true, items: [], types: [] } }, 'kernel'],
    ['#/usage', { '/api/overview': { available: false }, '/api/costs': { enabled: false } }, 'activity']]) {
    const env = await boot(hash, routes);
    const head = tree(view(env)).find((e) => /\bpage-head\b/.test(e.className || ''));
    assert.ok(tree(head).some((e) => e.tagName === 'a' && e.attrs.href === `#/guide/${slug}`), hash);
  }
});

test('a missing memory offers an explicit recovery link to the memory list', async () => {
  for (const source of ['', '?source=engram']) {
    const env = await boot(`#/memory/missing${source}`);
    assert.match(view(env).textContent, source ? /not found in Engram/ : /not found in amauta memory/);
    const returns = tree(view(env)).filter((e) => e.tagName === 'a' && /^#\/memory(?:\?|$)/.test(e.attrs.href));
    assert.equal(returns.length, 2, 'breadcrumb and explicit recovery');
    assert.ok(returns.every((e) => e.attrs.href === `#/memory${source}`));
    assert.doesNotMatch(view(env).textContent, /\[\[topic\]\]/);
  }
});

test('an unknown address offers search next to the way back to Today', async () => {
  const env = await boot('#/nonexistent/zz');
  const search = tree(view(env)).find((e) => e.tagName === 'button' && /Search the wiki/.test(e.textContent));
  assert.ok(search);
  search.click();
  const dlg = env.document.getElementById('palette');
  assert.ok(dlg.open || dlg.getAttribute('open') !== undefined, 'the palette opened');
});
