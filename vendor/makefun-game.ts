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
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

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
  code: string;
  path: string;
  limit?: number;
  reason?: string;
  constructor(code: string, path: string, detail?: string) {
    super(detail ?? code);
    this.code = code;
    this.path = path;
  }
}

export function buildDossier(dir: string, caps: DossierCaps): string {
  const dossier: Record<string, unknown> = {};
  const screenshots: string[] = [];
  const gameFiles: string[] = [];
  let gameBytes = 0;

  const walk = (rel: string) => {
    const abs = join(dir, rel);
    const st = statSync(abs);
    if (st.isDirectory()) {
      for (const name of readdirSync(abs)) walk(join(rel, name));
      return;
    }
    if (rel === 'dossier.json') return;
    if (rel.startsWith('screenshots/')) {
      screenshots.push(rel);
      return;
    }
    if (rel.startsWith('game/')) {
      gameFiles.push(rel);
      gameBytes += st.size;
    }
  };
  walk('');

  if (screenshots.length > caps.screenshots.max) {
    throw new DossierError('screenshot_cap', screenshots[caps.screenshots.max] ?? 'screenshots', `more than ${caps.screenshots.max} screenshots`);
  }
  for (const s of screenshots) {
    const bytes = statSync(join(dir, s)).size;
    if (bytes > caps.screenshots.max_bytes) {
      throw new DossierError('screenshot_cap', s, `over ${caps.screenshots.max_bytes} bytes`);
    }
  }
  if (gameFiles.length > caps.game_max_files) {
    throw new DossierError('game_cap', gameFiles[caps.game_max_files] ?? 'game', `more than ${caps.game_max_files} files`);
  }
  if (gameBytes > caps.game_max_bytes) {
    throw new DossierError('game_cap', 'game', `over ${caps.game_max_bytes} bytes`);
  }
  for (const f of gameFiles) {
    if (Buffer.byteLength(f) > caps.game_path_max_bytes) {
      throw new DossierError('game_cap', f, `path over ${caps.game_path_max_bytes} bytes`);
    }
  }

  const indexHtml = readFileSync(join(dir, 'game/index.html'), 'utf8');
  if (Buffer.byteLength(indexHtml) > INDEX_HTML_MAX_BYTES) {
    throw new DossierError('game_cap', 'game/index.html', `over ${INDEX_HTML_MAX_BYTES} bytes`);
  }

  dossier.title = 'Reel Debt';
  dossier.game = 'A top-down fishing game: cast, hook fish, sell them, pay the dock fee, survive 8 days.';
  dossier.screenshots = screenshots;
  dossier.game_files = gameFiles.length;
  dossier.game_bytes = gameBytes;
  return JSON.stringify(dossier, null, 2);
}
