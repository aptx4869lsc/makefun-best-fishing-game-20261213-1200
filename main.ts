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
  const walk = (d: string, rel: string) => {
    for (const entry of readdirSync(d)) {
      const full = join(d, entry);
      const r = rel ? `${rel}/${entry}` : entry;
      const st = lstatSync(full);
      if (st.isDirectory()) walk(full, r);
      else {
        const size = st.size;
        if (r.startsWith('screenshots/')) {
          if (r.split('/').length - 1 > caps.screenshots.max) lines.push(`dossier cap: ${r} over ${caps.screenshots.max} screenshots`);
          if (size > caps.screenshots.max_bytes) lines.push(`dossier cap: ${r} over ${caps.screenshots.max_bytes} bytes`);
        }
        if (r.startsWith('game/') && size > GAME_PATH_MAX_BYTES) lines.push(`game cap: ${r} over ${GAME_PATH_MAX_BYTES} bytes`);
        if (r === 'game/index.html' && size > INDEX_HTML_MAX_BYTES) lines.push(`game cap: game/index.html over ${INDEX_HTML_MAX_BYTES} bytes`);
      }
    }
  };
  walk(join(dir, label), '');
  lines.push(`dossier cap: ${err.message}`);
  return lines.join('\n');
}
