// Personal skill link ownership and fallback-copy fingerprints, independent of managed asset rendering.
import { createHash } from 'node:crypto';
import { lstat, readFile, readlink, rm } from 'node:fs/promises';
import path from 'node:path';
import { writeFileAtomic } from '../core/fsatomic.js';
import { listFiles } from './assets.js';

export const COPY_MARKER = '.amauta-copy';
const recordFile = (stateDir) => path.join(stateDir, 'personal-skills.json');
const asMap = (v) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? v : {});

/** Each link or copy maps a destination to its source; legacy records may have no copy fingerprints. */
export async function readPersonalRecord(stateDir) {
  try {
    const rec = JSON.parse(await readFile(recordFile(stateDir), 'utf8'));
    return { links: asMap(rec?.links), copies: asMap(rec?.copies), copyState: asMap(rec?.copyState) };
  } catch {
    return { links: {}, copies: {}, copyState: {} };
  }
}

export async function writePersonalRecord(stateDir, rec) {
  const file = recordFile(stateDir);
  const hasCopies = Object.keys(rec.copies).length > 0;
  if (!hasCopies && Object.keys(rec.links).length === 0) {
    await rm(file, { force: true });
    return;
  }
  await writeFileAtomic(file, `${JSON.stringify(hasCopies ? rec : { links: rec.links }, null, 2)}\n`);
}

async function digestEntry(file) {
  const meta = await lstat(file);
  if (meta.isSymbolicLink()) return ['link', await readlink(file)];
  if (meta.isFile()) return ['file', createHash('sha256').update(await readFile(file)).digest('hex')];
  return null;
}

export async function skillDigest(dir) {
  try {
    if (!(await lstat(dir)).isDirectory()) return null;
    const hash = createHash('sha256');
    for (const rel of await listFiles(dir)) {
      if (rel === COPY_MARKER) continue;
      const entry = await digestEntry(path.join(dir, rel));
      if (entry === null) return null;
      hash.update(JSON.stringify([rel.split(path.sep).join('/'), ...entry]));
    }
    return hash.digest('hex');
  } catch {
    return null;
  }
}

export async function copyDigests(dest, target) {
  const [source, peer] = await Promise.all([skillDigest(target), skillDigest(dest)]);
  return { source, peer };
}

/** Fingerprint only recorded fallback copies; linked and unmanaged skill contents need no refresh. */
export async function personalCopyFingerprints(stateDir, dirs) {
  const { copies } = await readPersonalRecord(stateDir);
  const pairs = Object.entries(copies).filter(([dest, target]) => typeof target === 'string' && dest !== target &&
    dirs.includes(path.dirname(dest)) && dirs.includes(path.dirname(target)));
  return Object.fromEntries(await Promise.all(pairs.map(async ([dest, target]) => [dest, await copyDigests(dest, target)])));
}
