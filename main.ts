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
 * first: a cap (`dossier cap:`) with the path it is over, then the file's size in bytes and the cap it trips.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (what: string, path: string, size: number, cap: number) => {
    lines.push(`dossier cap: ${what} over ${path} — ${size} bytes is over ${cap}`);
  };
  const walk = (d: string, rel: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const r = rel ? `${rel}/${name}` : name;
      const st = lstatSync(p);
      if (st.isDirectory()) { walk(p, r); continue; }
      if (st.size > caps.text_max_bytes) push('text_max_bytes', r, st.size, caps.text_max_bytes);
    }
  };
  walk(join(dir, label), '');
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const names = readdirSync(shotsDir);
    if (names.length > caps.screenshots.max) {
      lines.push(`dossier cap: screenshots.max over screenshots — ${names.length} files is over ${caps.screenshots.max}`);
    }
    for (const name of names) {
      const st = lstatSync(join(shotsDir, name));
      if (st.size > caps.screenshots.max_bytes) push('screenshots.max_bytes', `screenshots/${name}`, st.size, caps.screenshots.max_bytes);
    }
  }
  const gameDir = join(dir, label);
  if (existsSync(gameDir)) {
    let files = 0;
    let bytes = 0;
    const walkGame = (d: string, rel: string) => {
      for (const name of readdirSync(d)) {
        const p = join(d, name);
        const r = rel ? `${rel}/${name}` : name;
        const st = lstatSync(p);
        if (st.isDirectory()) { walkGame(p, r); continue; }
        files += 1;
        bytes += st.size;
        if (Buffer.byteLength(r, 'utf8') > caps.game_path_max_bytes) push('game_path_max_bytes', r, Buffer.byteLength(r, 'utf8'), caps.game_path_max_bytes);
      }
    };
    walkGame(gameDir, '');
    if (files > caps.game_max_files) lines.push(`dossier cap: game_max_files over game — ${files} files is over ${caps.game_max_files}`);
    if (bytes > caps.game_max_bytes) lines.push(`dossier cap: game_max_bytes over game — ${bytes} bytes is over ${caps.game_max_bytes}`);
  }
  const indexHtml = join(dir, 'game', 'index.html');
  if (existsSync(indexHtml) && lstatSync(indexHtml).size > INDEX_HTML_MAX_BYTES) {
    push('index_html_max_bytes', 'game/index.html', lstatSync(indexHtml).size, INDEX_HTML_MAX_BYTES);
  }
  const dossier = join(dir, 'dossier.json');
  if (existsSync(dossier) && lstatSync(dossier).size > DOSSIER_MAX_BYTES) {
    push('dossier_max_bytes', 'dossier.json', lstatSync(dossier).size, DOSSIER_MAX_BYTES);
  }
  if (lines.length === 0) lines.push(String(err));
  return lines.join('\n');
}
