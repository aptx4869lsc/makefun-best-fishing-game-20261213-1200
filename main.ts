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
 * first: a cap (`dossier cap:`) with the path it is over (`dossier path:`), then the same for every other cap, so one
 * run tells you everything to fix before the scorer sees it.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines = [`dossier cap: ${err.message}`];
  const push = (what: string, cap: string, path: string) => {
    lines.push(`dossier cap: ${what} over ${cap} (${path})`);
  };
  const walk = (d: string, depth: number): void => {
    if (depth > 6) return;
    let entries: string[];
    try {
      entries = require('node:fs').readdirSync(d, { withFileTypes: true }) as unknown as string[];
    } catch {
      return;
    }
    for (const e of entries) {
      const p = join(d, String(e));
      const st = lstat(p);
      if (!st) continue;
      if (st.isDirectory()) walk(p, depth + 1);
      else check(p);
    }
  };
  const lstat = (p: string): { isDirectory(): boolean; isFile(): boolean; size: number } | null => {
    try {
      const s = require('node:fs').lstatSync(p);
      return { isDirectory: () => s.isDirectory(), isFile: () => s.isFile(), size: s.size };
    } catch {
      return null;
    }
  };
  const check = (p: string): void => {
    const st = lstat(p);
    if (!st || !st.isFile()) return;
    const rel = p.slice(dir.length + 1);
    if (rel.startsWith('screenshots/')) {
      if (rel.length > caps.screenshots.max_bytes) push('screenshot bytes', `${caps.screenshots.max_bytes}`, rel);
      return;
    }
    if (rel.startsWith('game/')) {
      if (p.length > caps.game_path_max_bytes) push('game path bytes', `${caps.game_path_max_bytes}`, rel);
      if (st.size > caps.game_max_bytes) push('game file bytes', `${caps.game_max_bytes}`, rel);
    }
    if (rel === 'dossier.json' && st.size > caps.text_max_bytes) push('dossier text bytes', `${caps.text_max_bytes}`, rel);
  };
  walk(join(dir, label), 0);
  // game/ file count and total bytes
  let files = 0;
  let total = 0;
  const count = (d: string): void => {
    let entries: string[];
    try {
      entries = require('node:fs').readdirSync(d, { withFileTypes: true }) as unknown as string[];
    } catch {
      return;
    }
    for (const e of entries) {
      const p = join(d, String(e));
      const st = lstat(p);
      if (!st) continue;
      if (st.isDirectory()) count(p);
      else if (st.isFile()) {
        files++;
        total += st.size;
      }
    }
  };
  count(join(dir, label));
  if (files > caps.game_max_files) push('game file count', `${caps.game_max_files}`, `${files} files`);
  if (total > caps.game_max_bytes) push('game total bytes', `${caps.game_max_bytes}`, `${total} bytes`);
  void INDEX_HTML_MAX_BYTES;
  void DOSSIER_MAX_BYTES;
  void DOSSIER_MAX_IMAGES;
  return lines.join('\n');
}
