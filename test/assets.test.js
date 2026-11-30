import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { loadManifest, assetPath, readAssetText, listFiles } from '../src/install/assets.js';

test('manifest records the upstream commit and every referenced asset exists', async () => {
  const m = await loadManifest();
  assert.equal(m.schema, 'amauta.assets/v1');
  assert.match(m.upstream.commit, /^[0-9a-f]{40}$/);
  const refs = [
    ...m.claudeMd.map((s) => s.source).filter((s) => !s.startsWith('persona:')),
    ...Object.values(m.personas).flatMap((p) => [p.residual, p.outputStyle]),
    m.settingsOverlay,
    ...m.agentFooters.map((f) => f.source),
    ...m.agents.map((a) => `${m.agentsDir}/${a.name}.md`),
    ...m.skills.map((s) => `${m.skillsDir}/${s}/SKILL.md`),
  ];
  for (const r of refs) assert.ok(existsSync(assetPath(r)), `missing asset ${r}`);
});

test('always-on CLAUDE.md sources are plain files that fit the 20k budget and carry no gentle-ai review machinery', async () => {
  const m = await loadManifest();
  let total = 0;
  for (const s of m.claudeMd) {
    const source = s.source.startsWith('persona:') ? m.personas.gentleman.residual : s.source;
    const text = await readAssetText(source);
    total += text.length;
    assert.ok(!text.includes('{{'), `placeholder left in ${source}`);
    assert.doesNotMatch(text, /gentle-ai|consent envelope|lineage|receipt|Lossless/i, `gentle-ai machinery in ${source}`);
  }
  assert.ok(total <= 20000, `CLAUDE.md sources total ${total} chars (> 20000)`);
  const orchestrator = await readAssetText('core/orchestrator.md');
  assert.match(orchestrator, /Organic Driven Development/);
  assert.match(orchestrator, /review assess/);
});

test('installed workflow keeps exploration lightweight and stops repeating blocked work', async () => {
  const core = await readAssetText('core/orchestrator.md');
  const data = await readAssetText('skills/data/SKILL.md');
  const memory = await readAssetText('engram/protocol-slim.md');
  assert.match(core, /Exploration:.*no task file/i);
  assert.match(core, /Promotion:.*explicit/i);
  assert.match(core, /Operations:.*per target/i);
  assert.match(core, /two attempts.*same blocker.*no new evidence/i);
  assert.match(core, /once while it remains in context/i);
  assert.match(data, /Exploration does not require.*formal contract/i);
  assert.match(memory, /not on routine replies/i);
  for (const persona of Object.values((await loadManifest()).personas)) {
    assert.doesNotMatch(await readAssetText(persona.residual), /<available_skills>/);
  }
});

test('listFiles walks a directory recursively with relative sorted paths', async () => {
  const files = await listFiles(assetPath('skills/judgment-day'));
  assert.ok(files.includes('SKILL.md'));
  assert.ok(files.includes(path.join('references', 'prompts-and-formats.md')));
  assert.deepEqual(files, [...files].sort());
});

test('codegraph-guidance refers to the upstream codegraph CLI, not gentle-ai', async () => {
  const text = await readFile(new URL('../assets/core/codegraph-guidance.md', import.meta.url), 'utf8');
  assert.ok(!text.includes('gentle-ai'));
  assert.match(text, /`codegraph init`/);
});

test('engram protocol only names tools the Python memory server exposes and none of the removed flows', async () => {
  const server = await readFile(new URL('../python/amauta/memory/server.py', import.meta.url), 'utf8');
  const tools = new Set([...server.matchAll(/_tool\("(\w+)"/g)].map((m) => m[1]));
  assert.ok(tools.has('mem_save'));
  const protocol = await readAssetText('engram/protocol-slim.md');
  for (const name of new Set(protocol.match(/\bmem_\w+/g))) assert.ok(tools.has(name), `protocol mentions ${name}, which the server does not implement`);
  assert.doesNotMatch(protocol, /recovery_token|ambiguous_project|available_projects|capture_prompt|mem_review|mem_judge/);
  assert.match(protocol, /do not save|never save/i); // derivable-content rule
});
