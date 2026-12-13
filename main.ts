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
 * first: a cap (`dossier cap:`) with the path it is over, then the file's size in bytes.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (cap: string, path: string, bytes: number) =>
    lines.push(`${cap}: ${path} (${bytes} bytes)`);
  const walk = (rel: string, abs: string) => {
    const st = statSyncOrThrow(abs);
    if (st.isDirectory()) {
      for (const name of readdirSyncOrThrow(abs)) walk(rel ? `${rel}/${name}` : name, join(abs, name));
      return;
    }
    const bytes = st.size;
    if (bytes > caps.text_max_bytes) push('dossier cap: text_max_bytes', `${rel}`, bytes);
    if (rel.startsWith('screenshots/') && bytes > caps.screenshots.max_bytes)
      push('dossier cap: screenshots.max_bytes', `${rel}`, bytes);
    if (rel.startsWith('game/') && bytes > GAME_PATH_MAX_BYTES) push('dossier cap: game_path_max_bytes', `${rel}`, bytes);
    if (rel === 'game/index.html' && bytes > INDEX_HTML_MAX_BYTES) push('dossier cap: index_html_max_bytes', `${rel}`, bytes);
  };
  walk(label, join(dir, label));
  if (err.code === 'too_many_screenshots')
    lines.push(`dossier cap: screenshots.max: ${err.path} (${err.count} screenshots, max ${caps.screenshots.max})`);
  if (err.code === 'too_many_game_files') lines.push(`dossier cap: game_max_files: game/ (${err.count} files, max ${caps.game_max_files})`);
  if (err.code === 'game_too_big') lines.push(`dossier cap: game_max_bytes: game/ (${err.bytes} bytes, max ${caps.game_max_bytes})`);
  if (err.code === 'dossier_too_big') lines.push(`dossier cap: dossier_max_bytes: dossier.json (${err.bytes} bytes, max ${DOSSIER_MAX_BYTES})`);
  if (err.code === 'too_many_images') lines.push(`dossier cap: dossier_max_images: dossier.json (${err.count} images, max ${DOSSIER_MAX_IMAGES})`);
  return `dossier refusals for ${dir}:\n${lines.join('\n')}\n${err.message}`;
}

function statSyncOrThrow(p: string) {
  const { statSync } = require('node:fs') as typeof import('node:fs');
  return statSync(p);
}

function readdirSyncOrThrow(p: string) {
  const { readdirSync } = require('node:fs') as typeof import('node:fs');
  return readdirSync(p);
}
