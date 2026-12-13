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
 * first: a cap (`dossier cap:`) with the path it is over, then the file's own size, then the cap's number.
 */
function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [`dossier cap: ${label} over ${err.cap} (${err.path}): ${err.actual} > ${err.limit}`];
  const walk = (d: string, rel: string): void => {
    for (const name of ['screenshots', 'game']) {
      const sub = join(d, name);
      if (!existsSync(sub)) continue;
      for (const entry of readDirEntries(sub)) {
        const p = join(sub, entry.name);
        const r = rel ? `${rel}/${name}/${entry.name}` : `${name}/${entry.name}`;
        if (entry.isDirectory) walk(p, r);
        else if (entry.isFile) lines.push(...fileRefusals(p, r, caps));
      }
    }
  };
  walk(dir, '');
  return lines.join('\n');
}

function readDirEntries(dir: string): Array<{ name: string; isDirectory: boolean; isFile: boolean }> {
  return readdirSync(dir).map((name) => {
    const p = join(dir, name);
    const stat = statSync(p);
    return { name, isDirectory: stat.isDirectory(), isFile: stat.isFile() };
  });
}

function fileRefusals(path: string, rel: string, caps: DossierCaps): string[] {
  const out: string[] = [];
  const bytes = byteLength(path);
  if (rel.startsWith('screenshots/')) {
    if (bytes > caps.screenshots.max_bytes) out.push(`dossier cap: screenshots over ${caps.screenshots.max_bytes} (${rel}): ${bytes} > ${caps.screenshots.max_bytes}`);
  } else if (rel.startsWith('game/')) {
    if (bytes > INDEX_HTML_MAX_BYTES && rel === 'game/index.html') out.push(`dossier cap: game/index.html over ${INDEX_HTML_MAX_BYTES} (${rel}): ${bytes} > ${INDEX_HTML_MAX_BYTES}`);
    if (byteLength(rel) > caps.game_path_max_bytes) out.push(`dossier cap: game path over ${caps.game_path_max_bytes} (${rel}): ${byteLength(rel)} > ${caps.game_path_max_bytes}`);
  }
  return out;
}

function byteLength(path: string): number {
  return statSync(path).size;
}
