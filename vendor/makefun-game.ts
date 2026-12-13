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
// buildDossier reads the entry's own game/ and screenshots/ and writes the dossier.json the judge reads.
// It refuses an entry that breaks the scorer's caps, with a DossierError naming the first cap it breaks.

export const DOSSIER_MAX_BYTES = 163840;
export const DOSSIER_MAX_IMAGES = 4;
export const GAME_PATH_MAX_BYTES = 1000;
export const INDEX_HTML_MAX_BYTES = 262144;

export type DossierCaps = {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
  game_path_max_bytes: number;
};

export class DossierError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DossierError';
  }
}

function readDir(dir: string): string[] {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

function walk(dir: string, out: string[]): void {
  for (const name of readDir(dir)) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isDirectory()) walk(p, out);
    else out.push(p);
  }
}

export function buildDossier(out: string, caps: DossierCaps): string {
  const gameDir = join(out, 'game');
  const shotsDir = join(out, 'screenshots');
  const files: string[] = [];
  walk(gameDir, files);
  const gameBytes = files.reduce((n, f) => n + lstatSync(f).size, 0);
  if (files.length > caps.game_max_files) throw new DossierError(`game has ${files.length} files, over ${caps.game_max_files}`);
  if (gameBytes > caps.game_max_bytes) throw new DossierError(`game is ${gameBytes} bytes, over ${caps.game_max_bytes}`);
  for (const f of files) {
    if (f.slice(gameDir.length).length > caps.game_path_max_bytes) throw new DossierError(`game path ${f} over ${caps.game_path_max_bytes} bytes`);
  }
  const indexPath = join(gameDir, 'index.html');
  if (existsSync(indexPath) && lstatSync(indexPath).size > INDEX_HTML_MAX_BYTES) throw new DossierError(`index.html over ${INDEX_HTML_MAX_BYTES} bytes`);

  const shots = readDir(shotsDir).filter((n) => n.endsWith('.png') || n.endsWith('.jpg') || n.endsWith('.jpeg')).sort();
  if (shots.length > caps.screenshots.max) throw new DossierError(`screenshots has ${shots.length}, over ${caps.screenshots.max}`);
  for (const s of shots) {
    const size = lstatSync(join(shotsDir, s)).size;
    if (size > caps.screenshots.max_bytes) throw new DossierError(`screenshot ${s} is ${size} bytes, over ${caps.screenshots.max_bytes}`);
  }

  const dossier = {
    title: 'Reel Debt',
    game: 'game/index.html',
    screenshots: shots.map((s) => `screenshots/${s}`),
    files: files.length,
    game_bytes: gameBytes,
    controls: 'Space cast, R reel, B shop, U upgrade, Enter start, N restart',
  };
  const text = JSON.stringify(dossier, null, 2);
  if (text.length > caps.text_max_bytes) throw new DossierError(`dossier is ${text.length} bytes, over ${caps.text_max_bytes}`);
  return text;
}
