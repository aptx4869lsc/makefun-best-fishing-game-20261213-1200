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
  const lines: string[] = [`dossier cap: ${err.message}`];
  const walk = (d: string, depth: number) => {
    if (depth > 3) return;
    const entries = readdirSafe(d);
    for (const name of entries) {
      const p = join(d, name);
      const st = lstatSafe(p);
      if (!st) continue;
      if (st.isDirectory()) walk(p, depth + 1);
      else if (st.isFile()) checkFile(p, label, caps, lines);
    }
  };
  walk(dir, 0);
  return lines.join('\n');
}

function readdirSafe(p: string): string[] {
  try { return readdirSync(p); } catch { return []; }
}

function lstatSafe(p: string) {
  try { return lstatSync(p); } catch { return null; }
}

function checkFile(p: string, label: string, caps: DossierCaps, lines: string[]) {
  const st = lstatSafe(p);
  if (!st || !st.isFile()) return;
  const bytes = st.size;
  const rel = p.split(/[\\/]/).slice(-2).join('/');
  if (p.endsWith('index.html') && bytes > INDEX_HTML_MAX_BYTES) lines.push(`${label} cap: ${rel} ${INDEX_HTML_MAX_BYTES} bytes`);
  if (bytes > GAME_PATH_MAX_BYTES) lines.push(`${label} cap: ${rel} ${GAME_PATH_MAX_BYTES} bytes`);
  if (bytes > DOSSIER_MAX_BYTES) lines.push(`${label} cap: ${rel} ${DOSSIER_MAX_BYTES} bytes`);
  if (p.includes('screenshots') && bytes > DOSSIER_MAX_IMAGES) lines.push(`${label} cap: ${rel} ${DOSSIER_MAX_IMAGES} bytes`);
}
