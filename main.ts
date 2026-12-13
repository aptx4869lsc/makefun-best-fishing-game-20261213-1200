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

function refusalReport(dir: string, label: string, c: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const add = (m: string) => lines.push(m);
  if (err.code === 'dossier cap') add(`dossier cap: ${err.path} over ${err.limit} bytes`);
  else if (err.code === 'too many screenshots') add(`screenshots: more than ${c.screenshots.max}`);
  else if (err.code === 'screenshot too large') add(`screenshot: ${err.path} over ${c.screenshots.max_bytes} bytes`);
  else if (err.code === 'too many game files') add(`game: more than ${c.game_max_files} files`);
  else if (err.code === 'game too large') add(`game: over ${c.game_max_bytes} bytes`);
  else if (err.code === 'game path too long') add(`game path: ${err.path} over ${c.game_path_max_bytes} bytes`);
  else if (err.code === 'index html too large') add(`index.html: over ${INDEX_HTML_MAX_BYTES} bytes`);
  else add(String(err));
  return lines.join('\n');
}
