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

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: same block in every make.fun game kit's main.ts ----

function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const walk = (d: string, kind: string) => {
    for (const e of readDirEntries(d)) {
      const p = join(d, e.name);
      const st = lstatSync(p);
      if (st.isDirectory()) walk(p, kind);
      else if (st.isSymbolicLink()) continue;
      else checkFile(p, kind);
    }
  };
  const checkFile = (p: string, kind: string) => {
    const bytes = statBytes(p);
    const over = (cap: number, what: string) => `dossier cap: ${p} over ${what} (${bytes} > ${cap})`;
    if (kind === 'game') {
      if (Buffer.byteLength(p) > GAME_PATH_MAX_BYTES) lines.push(over(GAME_PATH_MAX_BYTES, 'game_path_max_bytes'));
      if (bytes > caps.game_max_bytes) lines.push(over(caps.game_max_bytes, 'game_max_bytes'));
    } else if (kind === 'screenshots') {
      if (bytes > caps.screenshots.max_bytes) lines.push(over(caps.screenshots.max_bytes, 'screenshot_max_bytes'));
    }
  };
  walk(join(dir, label), label);
  if (err.message) lines.push(err.message);
  return lines.join('\n');
}

function readDirEntries(d: string) {
  return readdirSync(d, { withFileTypes: true }).map((e) => ({ name: e.name }));
}

function statBytes(p: string): number {
  return statSize(p);
}

function statSize(p: string): number {
  return lstatSync(p).size;
}
