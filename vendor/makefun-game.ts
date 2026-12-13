// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
// It reads the game/ folder, screenshots/ and dossier.json caps, and refuses an entry that breaks them.

export interface DossierCaps {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  game_path_max_bytes: number;
}

export const DOSSIER_MAX_BYTES = 163840;
export const DOSSIER_MAX_IMAGES = 4;
export const GAME_PATH_MAX_BYTES = 1000;
export const INDEX_HTML_MAX_BYTES = 262144;

export class DossierError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DossierError';
  }
}

import { readdirSync, readFileSync, lstatSync, existsSync } from 'node:fs';
import { join } from 'node:path';

interface Entry {
  path: string;
  bytes: number;
}

function walk(dir: string, rel: string, out: Entry[]): void {
  const full = join(dir, rel);
  let names: string[];
  try {
    names = readdirSync(full);
  } catch {
    return;
  }
  for (const name of names.sort()) {
    const childRel = rel === '' ? name : join(rel, name);
    const st = lstatSync(join(dir, childRel));
    if (st.isDirectory()) walk(dir, childRel, out);
    else out.push({ path: childRel, bytes: st.size });
  }
}

export function buildDossier(out: string, caps: DossierCaps): string {
  const entries: Entry[] = [];
  walk(out, 'game', entries);
  if (entries.length > caps.game_max_files) throw new DossierError(`dossier cap: game_max_files: ${entries.length} > ${caps.game_max_files}`);
  let total = 0;
  for (const e of entries) {
    if (Buffer.byteLength(e.path, 'utf8') > caps.game_path_max_bytes) throw new DossierError(`dossier cap: game_path_max_bytes: ${e.path}`);
    total += e.bytes;
  }
  if (total > caps.game_max_bytes) throw new DossierError(`dossier cap: game_max_bytes: ${total} > ${caps.game_max_bytes}`);
  const shotsDir = join(out, 'screenshots');
  let shots: Entry[] = [];
  if (existsSync(shotsDir)) shots = readdirSync(shotsDir).map(name => ({ path: `screenshots/${name}`, bytes: lstatSync(join(shotsDir, name)).size }));
  if (shots.length > caps.screenshots.max) throw new DossierError(`dossier cap: screenshots max: ${shots.length} > ${caps.screenshots.max}`);
  for (const s of shots) if (s.bytes > caps.screenshots.max_bytes) throw new DossierError(`dossier cap: screenshot max_bytes: ${s.path} (${s.bytes} > ${caps.screenshots.max_bytes})`);
  const dossier: Record<string, unknown> = {
    game: entries.map(e => ({ path: e.path, bytes: e.bytes })),
    screenshots: shots.map(s => ({ path: s.path, bytes: s.bytes })),
    caps,
  };
  return JSON.stringify(dossier, null, 2);
}
