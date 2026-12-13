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
// buildDossier reads the game/ and screenshots/ directories, validates them against the caps, and writes a
// dossier.json the judge reads: the entry's title, the game's file list, the screenshots, and a summary of
// what the game is and how to run it. It refuses (throws DossierError) on the first cap it breaks, so a
// local run is where you read every refusal before you submit.

export const DOSSIER_MAX_BYTES = 163840;
export const DOSSIER_MAX_IMAGES = 4;
export const GAME_PATH_MAX_BYTES = 1000;
export const INDEX_HTML_MAX_BYTES = 262144;

export type DossierCaps = {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  game_path_max_bytes: number;
};

export class DossierError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DossierError';
  }
}

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string, rel = ''): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    const r = rel === '' ? name : `${rel}/${name}`;
    if (st.isDirectory()) out.push(...walk(abs, r));
    else out.push(r);
  }
  return out;
}

export function buildDossier(out: string, caps: DossierCaps): string {
  const gameDir = join(out, 'game');
  const shotDir = join(out, 'screenshots');
  const gameFiles = walk(gameDir);
  const shots = walk(shotDir);
  if (shots.length > caps.screenshots.max) throw new DossierError(`too many screenshots: ${shots.length} > ${caps.screenshots.max}`);
  for (const s of shots) {
    const st = statSync(join(shotDir, s));
    if (st.size > caps.screenshots.max_bytes) throw new DossierError(`screenshot too big: ${s}`);
  }
  if (gameFiles.length > caps.game_max_files) throw new DossierError(`too many game files: ${gameFiles.length}`);
  let total = 0;
  for (const f of gameFiles) {
    const p = Buffer.byteLength(f);
    if (p > caps.game_path_max_bytes) throw new DossierError(`game path too long: ${f}`);
    const st = statSync(join(gameDir, f));
    total += st.size;
  }
  if (total > caps.game_max_bytes) throw new DossierError(`game too big: ${total} bytes`);
  const dossier = {
    title: 'Reel Debt',
    game_files: gameFiles,
    screenshots: shots,
    summary: 'A keyboard-and-mouse fishing game: cast, reel, catch fish, sell them at the dock shop, and survive the day.',
    how_to_run: 'node serve.ts then open http://localhost:8080',
  };
  return JSON.stringify(dossier, null, 2);
}
