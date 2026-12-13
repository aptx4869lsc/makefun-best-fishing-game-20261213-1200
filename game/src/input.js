export const ACTION_CAST = 1;
export const ACTION_REEL = 2;
export const ACTION_SHOP = 4;
export const ACTION_UPGRADE = 8;
export const ACTION_START = 16;
export const ACTION_RESTART = 32;

const CAST = new Set(['Space', 'KeyC']);
const REEL = new Set(['KeyR', 'ArrowUp', 'KeyW']);
const SHOP = new Set(['KeyB']);
const UPGRADE = new Set(['KeyU']);
const START = new Set(['Enter']);
const RESTART = new Set(['KeyN']);

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => keys.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  canvas.addEventListener('click', () => pressed.add('Space'));
  return {
    down(code) { return keys.has(code); },
    take(action) {
      let hit = false;
      for (const code of pressed) {
        const sets = [CAST, REEL, SHOP, UPGRADE, START, RESTART];
        const idx = sets.findIndex((s) => s.has(code));
        if (idx >= 0 && (action & (1 << idx))) hit = true;
      }
      pressed.clear();
      return hit;
    },
    dispose() {
      removeEventListener('keydown', onKeyDown);
      removeEventListener('keyup', onKeyUp);
    },
  };
}
