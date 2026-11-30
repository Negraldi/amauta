// 0.8.1 (H7): two-key shortcuts jump to the hubs, never while typing, and the palette hint names them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './helpers/t15w3.js';

const key = (env, k, target = {}) => env.docListeners.keydown.forEach((fn) => fn({ key: k, target, preventDefault() {} }));

test('g then a letter opens a hub; typing in a field does not', async () => {
  const env = await boot('#/');
  for (const [k, hash] of [['p', '#/project'], ['m', '#/memory'], ['a', '#/usage'], ['c', '#/component'], ['h', '#/']]) {
    key(env, 'g'); key(env, k);
    assert.equal(env.location.hash, hash, k);
  }
  env.location.hash = '#/';
  key(env, 'g', { tagName: 'INPUT' }); key(env, 'p', { tagName: 'INPUT' });
  assert.equal(env.location.hash, '#/');
});

test('the palette hint names the shortcuts', async () => {
  const env = await boot('#/');
  assert.match(env.document.getElementById('palette-hint').textContent, /G then H \(Today\), P \(Projects\)/);
});
