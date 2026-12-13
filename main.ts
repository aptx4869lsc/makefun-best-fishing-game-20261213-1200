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
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, { text_max_bytes: 65536, screenshots: { max: 4, max_bytes: 524288 }, dashboard: { max_files: 400, max_bytes: 4194304 } }));
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

function refusalReport(dir: string, label: string, caps: DossierCaps, err: DossierError): string {
  const lines: string[] = [];
  const walk = (d: string, rel: string) => {
    const entries = readdirSyncSafe(d);
    for (const e of entries) {
      const full = join(d, e);
      const r = rel ? rel + '/' + e : e;
      const st = lstatSyncSafe(full);
      if (st.isDirectory()) walk(full, r);
      else checkFile(full, r);
    }
  };
  const checkFile = (full: string, r: string) => {
    const sz = statSyncSafe(full).size;
    if (r.length > caps.game_path_max_bytes) lines.push(`dossier cap: ${r} path over ${caps.game_path_max_bytes} bytes`);
    if (sz > caps.game_max_bytes) lines.push(`dossier cap: ${r} file over ${caps.game_max_bytes} bytes`);
  };
  walk(dir, '');
  if (err.message) lines.push('dossier cap: ' + err.message);
  return lines.join('\n');
}

function readdirSyncSafe(p: string): string[] { try { return readdirSync(p); } catch { return []; } }
function lstatSyncSafe(p: string) { try { return lstatSync(p); } catch { return { isDirectory: () => false } as any; } }
function statSyncSafe(p: string) { try { return statSync(p); } catch { return { size: 0 } as any; } }
