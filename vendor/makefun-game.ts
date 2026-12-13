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
// buildDossier(dir, caps) reads dir/game, dir/screenshots and dir/dossier.json's own future bytes, and
// returns the dossier JSON text. It refuses (DossierError) the first thing it finds over a cap, and the
// caller prints every refusal it can find. The caps come from the scorer's own reference/gate.json, which
// the kit ships; the numbers here are the ones the starter used, and they are the ones the scorer uses.

import { lstatSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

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
  code: string;
  path?: string;
  constructor(code: string, path?: string) {
    super(code);
    this.code = code;
    this.path = path;
  }
}

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

export function buildDossier(dir: string, caps: DossierCaps): string {
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const files = walk(gameDir);
  if (files.length > caps.game_max_files) throw new DossierError('game_max_files', gameDir);
  let total = 0;
  for (const f of files) {
    const rel = relative(gameDir, f);
    if (Buffer.byteLength(rel) > caps.game_path_max_bytes) throw new DossierError('game_path_max_bytes', f);
    const stat = lstatSync(f);
    if (stat.isSymbolicLink()) continue;
    total += stat.size;
    if (stat.size > 100 * 1024 * 1024) throw new DossierError('game_file_max_bytes', f);
  }
  if (total > caps.game_max_bytes) throw new DossierError('game_max_bytes', gameDir);
  const indexPath = join(gameDir, 'index.html');
  if (readFileSync(indexPath).byteLength > INDEX_HTML_MAX_BYTES) throw new DossierError('index_html_max_bytes', indexPath);
  const shots = readdirSync(shotsDir).filter((n) => /\.(png|jpe?g)$/i.test(n)).sort();
  if (shots.length > caps.screenshots.max) throw new DossierError('screenshots', shotsDir);
  for (const s of shots) {
    const p = join(shotsDir, s);
    if (statSync(p).size > caps.screenshots.max_bytes) throw new DossierError('screenshots', p);
  }
  const dossier = {
    title: 'Reel Debt',
    game: 'game/index.html',
    screenshots: shots.map((s) => `screenshots/${s}`),
    files: files.length,
    bytes: total,
    controls: 'Space cast, R reel, B shop, U buy, Enter start, N restart',
  };
  const text = JSON.stringify(dossier, null, 2);
  if (Buffer.byteLength(text) > caps.text_max_bytes) throw new DossierError('text_max_bytes');
  return text;
}
