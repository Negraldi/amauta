// 0.8.1 review round 1, third batch: the Guide overview lists its pages, the phone menu has its own Close button, Today's
// rail stays beside the feed down to 52rem and the focus columns line up with feed and rail on wide screens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInContext } from 'node:vm';
import { boot, tick, tree, view } from './helpers/t15w3.js';

const css = readFileSync(new URL('../python/amauta/portal/static/style.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../python/amauta/portal/static/index.html', import.meta.url), 'utf8');
const INDEX = { pages: [{ slug: 'overview', title: 'Overview' }, { slug: 'odd', title: 'ODD and review' }, { slug: 'portal', title: 'The portal' }] };

test('the Guide overview lists every page as links (contents you can scan)', async () => {
  const env = await boot('#/guide', { '/api/guide': INDEX, '/api/guide/page': { slug: 'overview', title: 'Overview', markdown: '# Overview\n\nText.' } });
  const toc = tree(view(env)).find((e) => e.tagName === 'nav' && /\bguide-toc\b/.test(e.className));
  assert.ok(toc, 'a contents list');
  const nodes = tree(view(env));
  assert.ok(nodes.findIndex((e) => e.tagName === 'h1') < nodes.indexOf(toc), 'the title precedes Contents');
  assert.equal(tree(toc).find((e) => e.tagName === 'ol').attrs.start, '2');
  assert.deepEqual(tree(toc).filter((e) => e.tagName === 'a').map((a) => a.attrs.href), ['#/guide/odd', '#/guide/portal']);
});

for (const mobile of [true, false]) test(`Guide exposes a readable outline before Mermaid (mobile=${mobile})`, async () => {
  const markdown = '# The portal\n\n```mermaid\nflowchart LR\n A[Collect activity] --> B[Read the ledger]\n```';
  const env = await boot('#/guide/portal', {
    '/api/guide': INDEX, '/api/guide/page': { slug: 'portal', title: 'The portal', markdown },
  }, { matchMedia: (query) => ({ matches: mobile && query === '(width < 35rem)', addEventListener() {} }) });
  const root = view(env);
  assert.match(root.textContent, /Collect activity/);
  assert.match(root.textContent, /Read the ledger/);
  const button = tree(root).find((e) => e.tagName === 'button' && e.textContent === 'Show the diagram');
  assert.ok(button);
  const phoneOrder = () => tree(root);
  assert.ok(phoneOrder().indexOf(button) < phoneOrder().findIndex((e) => e.className === 'flow-list'));
  assert.equal(runInContext('mermaidReady === null', env.__ctx), true);
  env.document.head = env.document.createElement('head');
  env.__ctx.innerHeight = 844;
  button.getBoundingClientRect = () => ({ bottom: 838 });
  button.scrollIntoView = (opts) => { button.scrollBlock = opts.block; };
  button.click();
  assert.equal(button.scrollBlock, 'center', 'opening near the fold makes room for the diagram without moving focus');
  assert.equal(tree(env.document.head).filter((e) => e.src === '/static/mermaid.min.js').length, 1);
  assert.equal(button.textContent, 'Show as a list');
  assert.ok(phoneOrder().includes(button), 'async content replaces only the diagram body, not the focused control');
  assert.ok(phoneOrder().some((e) => e.className === 'guide-diagram-viewport' && e.attrs.tabindex === '0'));
});

test('a diagram anchors on a painted label, without overriding someone who already panned', async () => {
  const env = await boot('#/');
  const panner = { scrollLeft: 0, scrollTop: 0, getBoundingClientRect: () => ({ left: 20, top: 200 }) };
  const labels = [null, { left: 2560, top: 700, width: 110, height: 25 }];
  const target = { isConnected: true, querySelectorAll: () => labels.map((rect) => ({
    textContent: rect ? 'First readable label' : '', getBoundingClientRect: () => rect,
  })) };
  const reveal = runInContext('revealGuideLabel', env.__ctx);
  reveal(panner, target, false);
  assert.deepEqual([panner.scrollLeft, panner.scrollTop], [2524, 484]);
  panner.scrollLeft = 125;
  reveal(panner, target, false);
  assert.equal(panner.scrollLeft, 125);
});

test('the phone menu has a Close button inside it that returns focus to Menu', async () => {
  assert.match(html, /<button id="nav-close" class="nav-close" type="button">Close menu<\/button>/);
  const env = await boot('#/');
  env.document.getElementById('nav-toggle').click();
  await tick();
  assert.equal(env.document.getElementById('shell').getAttribute('data-nav'), 'open');
  env.document.getElementById('nav-close').click();
  await tick();
  assert.equal(env.document.getElementById('shell').getAttribute('data-nav'), 'closed');
  assert.equal(env.document.getElementById('nav-toggle').focused, true);
});

test('CSS: Today keeps feed and rail side by side down to 52rem; from 72rem the focus columns match them', () => {
  const mid = /@media \(width < 72rem\) \{([\s\S]*?)\n\}/.exec(css)[1];
  assert.match(mid, /\.page\.home \{ grid-template-columns: minmax\(0, 1fr\) 15rem;/);
  const narrow = /@media \(width < 52rem\) \{([\s\S]*?)\n\}/.exec(css)[1];
  assert.match(narrow, /\.page\.home \{ grid-template-columns: minmax\(0, 1fr\);/);
  assert.match(css, /@media \(width >= 72rem\) \{ \.focus \{ grid-template-columns: minmax\(0, var\(--measure\)\) minmax\(var\(--rail-w\), 24rem\);/);
});
