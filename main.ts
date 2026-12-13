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
 * first: a cap (`dossier cap:`) with the path it is over, then every file over its own cap, then every path over
 * game_path_max_bytes. Reads the tree once, so it is cheap next to buildDossier's own walk.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines = [`dossier cap: ${err.message}`];
  const walk = (d: string, rel: string): void => {
    for (const name of readTree(d)) {
      const p = join(d, name);
      const r = rel === '' ? name : `${rel}/${name}`;
      const st = stat(p);
      if (st.isDirectory()) walk(p, r);
      else if (st.size > caps.screenshots.max_bytes && r.startsWith('screenshots/')) {
        lines.push(`screenshots/${r.slice('screenshots/'.length)}: ${st.size} bytes over ${caps.screenshots.max_bytes}`);
      } else if (st.size > INDEX_HTML_MAX_BYTES && r === 'game/index.html') {
        lines.push(`game/index.html: ${st.size} bytes over ${INDEX_HTML_MAX_BYTES}`);
      } else if (st.size > GAME_PATH_MAX_BYTES && Buffer.byteLength(r) > GAME_PATH_MAX_BYTES) {
        lines.push(`game/${r}: path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
    }
  };
  walk(dir, '');
  return lines.join('\n');
}

function readTree(d: string): string[] {
  return existsSync(d) ? readdirSync(d) : [];
}

function stat(p: string): { isDirectory(): boolean; size: number } {
  const st = lstatSync(p);
  return { isDirectory: () => st.isDirectory(), size: st.size };
}

// keep the imports the report block uses, so the file stays self-contained
import { lstatSync, readdirSync } from 'node:fs';
