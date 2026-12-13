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
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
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
 * first: a cap (`dossier cap:`) with the path it is over, then the file's size in bytes and the cap's number.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [`dossier cap: ${err.path} over ${err.cap} (${err.limit} bytes)`];
  const walk = (d: string, rel: string): void => {
    for (const name of readNames(d)) {
      const p = join(d, name);
      const r = rel ? `${rel}/${name}` : name;
      if (lstat(p).isDirectory()) walk(p, r);
      else if (r === 'dossier.json' || r === 'index.html') check(r, sizeOf(p));
      else if (r.startsWith('screenshots/')) check(r, sizeOf(p));
      else if (r.startsWith('game/')) check(r, sizeOf(p));
    }
  };
  const check = (r: string, bytes: number): void => {
    if (r === 'dossier.json' && bytes > caps.text_max_bytes) lines.push(`dossier cap: ${r} over text_max_bytes (${caps.text_max_bytes} bytes)`);
    if (r === 'index.html' && bytes > INDEX_HTML_MAX_BYTES) lines.push(`dossier cap: ${r} over index_html_max_bytes (${INDEX_HTML_MAX_BYTES} bytes)`);
    if (r.startsWith('screenshots/')) {
      if (bytes > caps.screenshots.max_bytes) lines.push(`dossier cap: ${r} over screenshot_max_bytes (${caps.screenshots.max_bytes} bytes)`);
    }
    if (r.startsWith('game/') && bytes > GAME_PATH_MAX_BYTES) lines.push(`dossier cap: ${r} over game_path_max_bytes (${GAME_PATH_MAX_BYTES} bytes)`);
  };
  walk(dir, label);
  return lines.join('\n');
}

function readNames(d: string): string[] {
  return readdirSync(d);
}

function lstat(p: string): { isDirectory(): boolean } {
  return lstatSync(p);
}

function sizeOf(p: string): number {
  return statSize(p);
}

function statSize(p: string): number {
  const fd = openSync(p, 'r');
  try {
    const st = fstatSync(fd);
    return st.size;
  } finally {
    closeSync(fd);
  }
}

import { closeSync, lstatSync, openSync, readdirSync, readSync, fstatSync } from 'node:fs';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES } from './vendor/makefun-game.ts';
void DOSSIER_MAX_BYTES; void DOSSIER_MAX_IMAGES; void readSync;
