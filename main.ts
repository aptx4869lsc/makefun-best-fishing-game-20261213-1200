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

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with the cap it is over, and exit 1. The
  // grader keeps a run's output from you, so a local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game and app kit's main.ts ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each, where buildDossier itself stops at the
 * first: a cap (`dossier cap:`) with the path it is over, then every file over a cap, then every path over a cap.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const add = (line: string) => lines.push(line);
  const walk = (d: string, rel: string) => {
    for (const name of readdirSyncSafe(d)) {
      const full = join(d, name);
      const r = rel === '' ? name : rel + '/' + name;
      const st = lstatSyncSafe(full);
      if (st === undefined) continue;
      if (st.isDirectory()) walk(full, r);
      else if (st.isFile()) {
        const bytes = st.size;
        if (r === 'index.html' && bytes > INDEX_HTML_MAX_BYTES) add(`dossier cap: ${r} is ${bytes} bytes, over ${INDEX_HTML_MAX_BYTES}`);
        if (bytes > caps.text_max_bytes && r !== 'index.html') add(`dossier cap: ${r} is ${bytes} bytes, over ${caps.text_max_bytes}`);
        if (r.startsWith('screenshots/') && bytes > caps.screenshots.max_bytes) add(`dossier cap: ${r} is ${bytes} bytes, over ${caps.screenshots.max_bytes}`);
        if (Buffer.byteLength(r, 'utf8') > GAME_PATH_MAX_BYTES) add(`dossier cap: path ${r} is ${Buffer.byteLength(r, 'utf8')} bytes, over ${GAME_PATH_MAX_BYTES}`);
      }
    }
  };
  walk(join(dir, label), label);
  const shotCount = countFiles(join(dir, 'screenshots'));
  if (shotCount > caps.screenshots.max) add(`dossier cap: screenshots/ holds ${shotCount} files, over ${caps.screenshots.max}`);
  const gameFiles = countFiles(join(dir, 'game'));
  if (gameFiles > caps.game_max_files) add(`dossier cap: game/ holds ${gameFiles} files, over ${caps.game_max_files}`);
  const gameBytes = dirSize(join(dir, 'game'));
  if (gameBytes > caps.game_max_bytes) add(`dossier cap: game/ is ${gameBytes} bytes, over ${caps.game_max_bytes}`);
  const dossierBytes = existsSync(join(dir, 'dossier.json')) ? statSyncSafe(join(dir, 'dossier.json'))?.size ?? 0 : 0;
  if (dossierBytes > DOSSIER_MAX_BYTES) add(`dossier cap: dossier.json is ${dossierBytes} bytes, over ${DOSSIER_MAX_BYTES}`);
  const images = countFiles(join(dir, 'screenshots'));
  if (images > DOSSIER_MAX_IMAGES) add(`dossier cap: ${images} screenshots, over ${DOSSIER_MAX_IMAGES}`);
  if (lines.length === 0) add(String(err));
  return lines.join('\n');
}

function readdirSyncSafe(d: string): string[] {
  try { return readdirSync(d); } catch { return []; }
}
function lstatSyncSafe(p: string): { isDirectory(): boolean; isFile(): boolean; size: number } | undefined {
  try { const st = lstatSync(p); return { isDirectory: () => st.isDirectory(), isFile: () => st.isFile(), size: st.size }; } catch { return undefined; }
}
function statSyncSafe(p: string): { size: number } | undefined {
  try { return statSync(p); } catch { return undefined; }
}
function countFiles(d: string): number {
  let n = 0;
  const walk = (p: string) => { for (const name of readdirSyncSafe(p)) { const full = join(p, name); const st = lstatSyncSafe(full); if (st === undefined) continue; if (st.isDirectory()) walk(full); else if (st.isFile()) n++; } };
  walk(d);
  return n;
}
function dirSize(d: string): number {
  let n = 0;
  const walk = (p: string) => { for (const name of readdirSyncSafe(p)) { const full = join(p, name); const st = lstatSyncSafe(full); if (st === undefined) continue; if (st.isDirectory()) walk(full); else if (st.isFile()) n += st.size; } };
  walk(d);
  return n;
}
