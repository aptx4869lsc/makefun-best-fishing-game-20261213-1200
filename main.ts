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
 * first: a cap (`dossier cap:`) with the path it refused, then the same walk again for the other caps, so one run
 * shows every problem instead of one. A walk that finds nothing prints nothing.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (cap: string, path: string) => lines.push(`dossier cap: ${cap} over ${path}`);
  const walk = (sub: string, kind: 'game' | 'screenshots' | 'dossier') => {
    const base = join(dir, sub);
    if (!existsSync(base)) return;
    const entries = readAll(base);
    if (kind === 'game') {
      if (entries.length > caps.game_max_files) push(`game_max_files ${caps.game_max_files}`, base);
      let bytes = 0;
      for (const e of entries) {
        bytes += e.bytes;
        if (e.path.length > caps.game_path_max_bytes) push(`game_path_max_bytes ${caps.game_path_max_bytes}`, e.path);
      }
      if (bytes > caps.game_max_bytes) push(`game_max_bytes ${caps.game_max_bytes}`, base);
    } else if (kind === 'screenshots') {
      if (entries.length > caps.screenshots.max) push(`screenshots.max ${caps.screenshots.max}`, base);
      for (const e of entries) if (e.bytes > caps.screenshots.max_bytes) push(`screenshots.max_bytes ${caps.screenshots.max_bytes}`, e.path);
    } else {
      if (err.code === 'text_max_bytes') push(`text_max_bytes ${caps.text_max_bytes}`, join(dir, 'dossier.json'));
    }
  };
  walk(label, 'game');
  walk('screenshots', 'screenshots');
  walk('dossier.json', 'dossier');
  if (lines.length === 0) lines.push(String(err));
  return lines.join('\n');
}

/** Every file under `dir` as { path, bytes }, depth-first, symlinks skipped (a symlink counts 0). */
function readAll(dir: string): { path: string; bytes: number }[] {
  const out: { path: string; bytes: number }[] = [];
  const visit = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = lstatSync(p);
      if (st.isDirectory()) visit(p);
      else if (st.isFile()) out.push({ path: p, bytes: st.size });
    }
  };
  visit(dir);
  return out;
}
