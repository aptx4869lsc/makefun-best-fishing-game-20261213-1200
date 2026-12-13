// Reel Debt — a fishing game entry (Node 22, standard library only).
// The game lives in game/ as plain static files a desktop browser loads offline.
// This program copies game/ and screenshots/ beside itself to /output and writes
// /output/dossier.json with the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
copyFiles(join(here, 'dashboard'), join(out, 'dashboard'));
copyFiles(join(here, 'screenshots'), join(out, 'screenshots'));
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const seen = new Set<string>();
  const add = (path: string, cap: string) => {
    const key = path + '|' + cap;
    if (seen.has(key)) return;
    seen.add(key);
    lines.push(`dossier cap: ${path} over ${cap}`);
  };
  const walk = (rel: string) => {
    const full = join(dir, rel);
    if (!existsSync(full)) return;
    const st = statSyncSafe(full);
    if (st === null) return;
    if (st.isDirectory()) {
      for (const name of readdirSafe(full)) walk(rel === '' ? name : rel + '/' + name);
      return;
    }
    const bytes = st.size;
    if (bytes > caps.text_max_bytes) add(rel, `text_max_bytes ${caps.text_max_bytes}`);
    if (rel.startsWith('screenshots/') && bytes > caps.screenshots.max_bytes) add(rel, `screenshot_max_bytes ${caps.screenshots.max_bytes}`);
    if (rel.startsWith('game/') && bytes > GAME_PATH_MAX_BYTES) add(rel, `game_path_max_bytes ${GAME_PATH_MAX_BYTES}`);
    if (rel === 'game/index.html' && bytes > INDEX_HTML_MAX_BYTES) add(rel, `index_html_max_bytes ${INDEX_HTML_MAX_BYTES}`);
  };
  walk('');
  const shots = countFiles(join(dir, 'screenshots'));
  if (shots > caps.screenshots.max) add('screenshots/', `screenshots_max ${caps.screenshots.max}`);
  const gameFiles = countFiles(join(dir, 'game'));
  if (gameFiles > caps.game_max_files) add('game/', `game_max_files ${caps.game_max_files}`);
  const gameBytes = dirBytes(join(dir, 'game'));
  if (gameBytes > caps.game_max_bytes) add('game/', `game_max_bytes ${caps.game_max_bytes}`);
  if (lines.length === 0) lines.push(`dossier cap: ${err.message}`);
  return lines.join('\n');
}

function statSyncSafe(p: string): { isDirectory(): boolean; size: number } | null {
  try {
    const st = statSync(p);
    return { isDirectory: () => st.isDirectory(), size: st.size };
  } catch {
    return null;
  }
}

function readdirSafe(p: string): string[] {
  try {
    return readdirSync(p);
  } catch {
    return [];
  }
}

function countFiles(p: string): number {
  let n = 0;
  const walk = (d: string) => {
    for (const name of readdirSafe(d)) {
      const full = join(d, name);
      const st = statSyncSafe(full);
      if (st === null) continue;
      if (st.isDirectory()) walk(full);
      else n++;
    }
  };
  walk(p);
  return n;
}

function dirBytes(p: string): number {
  let total = 0;
  const walk = (d: string) => {
    for (const name of readdirSafe(d)) {
      const full = join(d, name);
      const st = statSyncSafe(full);
      if (st === null) continue;
      if (st.isDirectory()) walk(full);
      else total += st.size;
    }
  };
  walk(p);
  return total;
}
