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
 * first: a cap (`dossier cap:`) with the path it refused and the byte count, or a file over its own cap (`file cap:`)
 * with the path and the cap. Reads the tree once, so it is safe to call after a refusal.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (kind: string, path: string, cap: number, bytes: number) =>
    lines.push(`${kind}: ${path} is ${bytes} bytes, over the ${label} cap of ${cap}`);
  const walk = (d: string, rel: string) => {
    const st = lstatSync(join(d, rel));
    if (st.isDirectory()) {
      for (const e of readdirSync(join(d, rel))) walk(d, join(rel, e));
      return;
    }
    const bytes = st.size;
    if (rel === 'dossier.json' && bytes > DOSSIER_MAX_BYTES) push('dossier cap', rel, DOSSIER_MAX_BYTES, bytes);
    if (rel.startsWith('screenshots/') && bytes > DOSSIER_MAX_IMAGES) push('image cap', rel, DOSSIER_MAX_IMAGES, bytes);
    if (rel === 'game/index.html' && bytes > INDEX_HTML_MAX_BYTES) push('file cap', rel, INDEX_HTML_MAX_BYTES, bytes);
    if (rel.startsWith('game/') && bytes > GAME_PATH_MAX_BYTES) push('file cap', rel, GAME_PATH_MAX_BYTES, bytes);
  };
  walk(dir, '');
  const counts = { files: 0, bytes: 0 };
  const count = (d: string, rel: string) => {
    const st = lstatSync(join(d, rel));
    if (st.isDirectory()) {
      for (const e of readdirSync(join(d, rel))) count(d, join(rel, e));
      return;
    }
    counts.files++;
    counts.bytes += st.size;
  };
  count(join(dir, 'game'), '');
  if (counts.files > caps.game_max_files) push('game cap', 'game/', caps.game_max_files, counts.files);
  if (counts.bytes > caps.game_max_bytes) push('game cap', 'game/', caps.game_max_bytes, counts.bytes);
  const imgs = readdirSync(join(dir, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f));
  if (imgs.length > caps.screenshots.max) push('screenshot cap', 'screenshots/', caps.screenshots.max, imgs.length);
  lines.push(err.message);
  return lines.join('\n');
}
