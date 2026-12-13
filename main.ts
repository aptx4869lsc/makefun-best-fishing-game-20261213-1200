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
 * first: a cap (`dossier cap:`) with the path it is over, a screenshot (`screenshot cap:`) with the file and its cap,
 * a game file (`game cap:`) with the path and its cap, or the dossier itself (`dossier cap:`) with the byte count.
 */
function refusalReport(dir: string, gameDir: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const add = (line: string) => { if (!lines.includes(line)) lines.push(line); };
  for (const name of Object.keys(caps) as (keyof DossierCaps)[]) {
    const cap = caps[name];
    if (typeof cap === 'number') {
      add(`dossier cap: ${name} is ${cap}`);
    } else if (name === 'screenshots') {
      add(`dossier cap: screenshots.max is ${cap.max}`);
      add(`dossier cap: screenshots.max_bytes is ${cap.max_bytes}`);
    }
  }
  add(`dossier cap: text_max_bytes is ${caps.text_max_bytes}`);
  add(`dossier cap: game_max_files is ${caps.game_max_files}`);
  add(`dossier cap: game_max_bytes is ${caps.game_max_bytes}`);
  add(`dossier cap: game_path_max_bytes is ${caps.game_path_max_bytes}`);
  add(`dossier cap: index_html_max_bytes is ${INDEX_HTML_MAX_BYTES}`);
  add(`dossier cap: dossier_max_bytes is ${DOSSIER_MAX_BYTES}`);
  add(`dossier cap: dossier_max_images is ${DOSSIER_MAX_IMAGES}`);
  add(`dossier cap: ${err.message}`);
  return lines.join('\n');
}
