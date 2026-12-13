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
// buildDossier reads the game/ and screenshots/ directories under `dir` (the output directory), checks
// them against `caps`, and returns a JSON string summarising the entry for the judge. It refuses an
// entry that breaks a cap with a DossierError naming the first path over it.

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

import { readdirSync, lstatSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

interface Entry {
  path: string;
  bytes: number;
}

function walk(dir: string): Entry[] {
  const out: Entry[] = [];
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const st = lstatSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push({ path: relative(dir, p), bytes: st.size });
  }
  return out;
}

export function buildDossier(dir: string, caps: DossierCaps): string {
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const entries = walk(gameDir);
  if (entries.length > caps.game_max_files) {
    throw new DossierError(`game cap: ${entries.length} files over ${caps.game_max_files}`);
  }
  let total = 0;
  for (const e of entries) {
    if (Buffer.byteLength(e.path, 'utf8') > caps.game_path_max_bytes) {
      throw new DossierError(`game cap: path ${e.path} over ${caps.game_path_max_bytes} bytes`);
    }
    total += e.bytes;
  }
  if (total > caps.game_max_bytes) {
    throw new DossierError(`game cap: ${total} bytes over ${caps.game_max_bytes}`);
  }
  const shots = walk(shotsDir);
  if (shots.length > caps.screenshots.max) {
    throw new DossierError(`screenshots cap: ${shots.length} over ${caps.screenshots.max}`);
  }
  for (const s of shots) {
    if (s.bytes > caps.screenshots.max_bytes) {
      throw new DossierError(`screenshots cap: ${s.path} over ${caps.screenshots.max_bytes} bytes`);
    }
  }
  const summary = {
    game_files: entries.length,
    game_bytes: total,
    screenshots: shots.map((s) => s.path),
    text_max_bytes: caps.text_max_bytes,
  };
  return JSON.stringify(summary, null, 2);
}
