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
 * first: a cap (`dossier cap:`) with the path it refused, then every other file over a cap, then the total.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [`dossier cap: ${err.message}`];
  const walk = (d: string, rel: string): void => {
    for (const name of readdirSafe(d)) {
      const full = join(d, name);
      const r = rel === '' ? name : `${rel}/${name}`;
      const st = statSafe(full);
      if (st === undefined) continue;
      if (st.isDirectory()) walk(full, r);
      else if (st.isFile()) reportFile(full, r);
    }
  };
  const reportFile = (full: string, r: string): void => {
    if (r === 'dossier.json') return;
    const st = statSafe(full);
    if (st === undefined) return;
    if (st.size > caps.text_max_bytes && r.startsWith('screenshots/') === false) {
      lines.push(`dossier cap: text_max_bytes ${caps.text_max_bytes} over ${r} (${st.size} bytes)`);
    }
    if (r.startsWith('screenshots/')) {
      if (st.size > caps.screenshots.max_bytes) {
        lines.push(`dossier cap: screenshots.max_bytes ${caps.screenshots.max_bytes} over ${r} (${st.size} bytes)`);
      }
      return;
    }
    if (r.startsWith('game/')) {
      if (Buffer.byteLength(r) > GAME_PATH_MAX_BYTES) {
        lines.push(`dossier cap: game_path_max_bytes ${GAME_PATH_MAX_BYTES} over ${r}`);
      }
      if (st.size > INDEX_HTML_MAX_BYTES && r === 'game/index.html') {
        lines.push(`dossier cap: index_html_max_bytes ${INDEX_HTML_MAX_BYTES} over ${r} (${st.size} bytes)`);
      }
    }
  };
  walk(join(dir, label), label);
  lines.push(`dossier cap: game_max_files ${caps.game_max_files} over ${label}/ (count them yourself: the walk above lists every file)`);
  lines.push(`dossier cap: game_max_bytes ${caps.game_max_bytes} over ${label}/ (sum the sizes the walk above prints)`);
  lines.push(`dossier cap: dossier_max_bytes ${DOSSIER_MAX_BYTES} over dossier.json`);
  lines.push(`dossier cap: dossier_max_images ${DOSSIER_MAX_IMAGES} over screenshots/`);
  return lines.join('\n');
}

function readdirSafe(d: string): string[] {
  try {
    return cpSync ? require('node:fs').readdirSync(d) : [];
  } catch {
    return [];
  }
}

function statSafe(f: string): { isDirectory(): boolean; isFile(): boolean; size: number } | undefined {
  try {
    const st = require('node:fs').statSync(f);
    return { isDirectory: () => st.isDirectory(), isFile: () => st.isFile(), size: st.size };
  } catch {
    return undefined;
  }
}
