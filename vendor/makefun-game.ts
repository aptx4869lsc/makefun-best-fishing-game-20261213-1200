// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
// buildDossier reads the game/ folder and screenshots/ folder under dir and writes a dossier.json
// summary the judge reads. It refuses an entry that breaks the scorer's caps.

export const DOSSIER_MAX_BYTES = 163840;
export const DOSSIER_MAX_IMAGES = 4;
export const GAME_PATH_MAX_BYTES = 1000;
export const INDEX_HTML_MAX_BYTES = 262144;

export interface DossierCaps {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  game_path_max_bytes: number;
}

export class DossierError extends Error {
  constructor(message: string) { super(message); this.name = 'DossierError'; }
}

interface ImageMeta { name: string; bytes: number; }

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.isFile()) out.push(p);
  }
}

export function buildDossier(dir: string, caps: DossierCaps): string {
  const gameDir = join(dir, 'game');
  const shotDir = join(dir, 'screenshots');
  const files: string[] = [];
  if (existsSync(gameDir)) walk(gameDir, files);
  const images: ImageMeta[] = [];
  if (existsSync(shotDir)) {
    for (const entry of readdirSync(shotDir, { withFileTypes: true })) {
      if (entry.isFile()) {
        const p = join(shotDir, entry.name);
        images.push({ name: entry.name, bytes: statSync(p).size });
      }
    }
  }
  images.sort((a, b) => a.name.localeCompare(b.name));
  if (images.length > caps.screenshots.max) throw new DossierError(`screenshots: ${images.length} over cap ${caps.screenshots.max}`);
  for (const img of images) if (img.bytes > caps.screenshots.max_bytes) throw new DossierError(`screenshots/${img.name}: ${img.bytes} over cap ${caps.screenshots.max_bytes}`);
  if (files.length > caps.game_max_files) throw new DossierError(`game: ${files.length} files over cap ${caps.game_max_files}`);
  let total = 0;
  for (const f of files) {
    const rel = relative(gameDir, f).split(sep).join('/');
    if (Buffer.byteLength(rel) > caps.game_path_max_bytes) throw new DossierError(`game path too long: ${rel}`);
    total += statSync(f).size;
  }
  if (total > caps.game_max_bytes) throw new DossierError(`game: ${total} bytes over cap ${caps.game_max_bytes}`);
  const indexPath = join(gameDir, 'index.html');
  if (existsSync(indexPath) && statSync(indexPath).size > INDEX_HTML_MAX_BYTES) throw new DossierError('game/index.html over cap');
  const dossier = {
    title: 'Reel Debt',
    summary: 'A keyboard-and-mouse fishing game: cast, reel, catch, sell.',
    controls: 'Space/C cast, R/Up/W reel, B shop, U upgrade, Enter start, N next day',
    screenshots: images.map((i) => i.name),
    game_files: files.length,
    game_bytes: total,
  };
  return JSON.stringify(dossier, null, 2);
}
