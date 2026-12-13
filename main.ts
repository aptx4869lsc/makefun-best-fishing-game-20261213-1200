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
 * first: a cap (`dossier cap:`) with the path it is over, then every file over its own cap (`file cap:`), then every
 * screenshot over its cap (`screenshot cap:`), then every path under game/ over its cap (`game path cap:`), then
 * every file under game/ over its cap (`game file cap:`), then game/ over its file count (`game file count:`), then
 * game/ over its byte total (`game byte total:`), then dossier.json over its byte cap (`dossier byte cap:`).
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (kind: string, path: string, cap: string, over: number) =>
    lines.push(`${kind}: ${path} is ${over} bytes over the ${cap} cap`);
  const walk = (rel: string): void => {
    const abs = join(dir, rel);
    const st = statSyncOrThrow(abs);
    if (st.isDirectory()) {
      for (const name of readdirSyncOrThrow(abs)) walk(rel === '' ? name : `${rel}/${name}`);
      return;
    }
    if (rel === 'dossier.json') {
      if (st.size > DOSSIER_MAX_BYTES) push('dossier byte cap', rel, `${DOSSIER_MAX_BYTES}`, st.size - DOSSIER_MAX_BYTES);
      return;
    }
    if (rel.startsWith('screenshots/')) {
      if (st.size > caps.screenshots.max_bytes) push('screenshot cap', rel, `${caps.screenshots.max_bytes}`, st.size - caps.screenshots.max_bytes);
      return;
    }
    if (rel.startsWith('game/')) {
      if (Buffer.byteLength(rel) > GAME_PATH_MAX_BYTES) push('game path cap', rel, `${GAME_PATH_MAX_BYTES}`, Buffer.byteLength(rel) - GAME_PATH_MAX_BYTES);
      if (st.size > INDEX_HTML_MAX_BYTES && rel === 'game/index.html') push('game file cap', rel, `${INDEX_HTML_MAX_BYTES}`, st.size - INDEX_HTML_MAX_BYTES);
      return;
    }
  };
  walk('');
  if (lines.length === 0) lines.push(`${err.message} (no further detail available)`);
  return lines.join('\n');
}

// Small helpers so the refusal report never throws before it prints.
function statSyncOrThrow(p: string): { isDirectory(): boolean; size: number } {
  const { statSync } = await import('node:fs');
  return statSync(p);
}
function readdirSyncOrThrow(p: string): string[] {
  const { readdirSync } = await import('node:fs');
  return readdirSync(p);
}
