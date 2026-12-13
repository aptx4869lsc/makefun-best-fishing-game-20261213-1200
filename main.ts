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

function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const push = (msg: string) => lines.push(msg);
  const walk = (d: string, label: string) => {
    const entries = readDirSafe(d);
    for (const name of entries) {
      const full = join(d, name);
      const st = lstatSafe(full);
      if (!st) continue;
      if (st.isDirectory()) walk(full, name + '/');
      else if (st.isFile()) {
        const bytes = st.size;
        if (label === 'game' && bytes > GAME_PATH_MAX_BYTES) push(`dossier cap: ${full} over ${GAME_PATH_MAX_BYTES} bytes (path)`);
        if (label === 'game' && bytes > INDEX_HTML_MAX_BYTES && name === 'index.html') push(`dossier cap: ${full} over ${INDEX_HTML_MAX_BYTES} bytes (index.html)`);
      }
    }
  };
  walk(dir, label);
  if (err.message) push(`dossier cap: ${err.message}`);
  return lines.join('\n') || 'dossier cap: unknown refusal';
}

function readDirSafe(d: string): string[] {
  try { return readdirSync(d); } catch { return []; }
}
function lstatSafe(full: string) {
  try { return lstatSync(full); } catch { return null; }
}

import { lstatSync as lstatSync2, readdirSync as readdirSync2 } from 'node:fs';
void lstatSync2; void readdirSync2;
void DOSSIER_MAX_BYTES; void DOSSIER_MAX_IMAGES;
