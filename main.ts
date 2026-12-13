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
  const seen = new Set<string>();
  const push = (line: string) => { if (!seen.has(line)) { seen.add(line); lines.push(line); } };
  push(`dossier cap: ${err.message}`);
  const walk = (d: string, label: string) => {
    let entries: string[];
    try { entries = require('node:fs').readdirSync(d); } catch { return; }
    for (const name of entries) {
      const p = join(d, name);
      let st;
      try { st = require('node:fs').statSync(p); } catch { continue; }
      if (st.isDirectory()) { walk(p, `${label}/${name}`); continue; }
      const rel = `${label}/${name}`.slice(0, 900);
      if (Buffer.byteLength(rel) > GAME_PATH_MAX_BYTES) push(`path too long: ${rel} (${GAME_PATH_MAX_BYTES} bytes)`);
      if (st.size > INDEX_HTML_MAX_BYTES && name === 'index.html') push(`index.html over ${INDEX_HTML_MAX_BYTES} bytes`);
      if (st.size > caps.game_max_bytes) push(`${rel} over ${caps.game_max_bytes} bytes`);
    }
  };
  walk(join(out, dir), label);
  const shots = join(out, 'screenshots');
  if (existsSync(shots)) {
    let names: string[];
    try { names = require('node:fs').readdirSync(shots); } catch { names = []; }
    if (names.length > caps.screenshots.max) push(`screenshots over ${caps.screenshots.max}`);
    for (const n of names) {
      const p = join(shots, n);
      let st;
      try { st = require('node:fs').statSync(p); } catch { continue; }
      if (st.size > caps.screenshots.max_bytes) push(`screenshots/${n} over ${caps.screenshots.max_bytes} bytes`);
    }
  }
  return lines.join('\n');
}
