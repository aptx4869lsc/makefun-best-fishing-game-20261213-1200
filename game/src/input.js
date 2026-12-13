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

export function createInput(target) {
  const pressed = new Set();
  const once = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    pressed.add(e.code);
    if (CAST.has(e.code)) once.add(ACTION_CAST);
    if (REEL.has(e.code)) once.add(ACTION_REEL);
    if (SHOP.has(e.code)) once.add(ACTION_SHOP);
    if (UPGRADE.has(e.code)) once.add(ACTION_UPGRADE);
    if (START.has(e.code)) once.add(ACTION_START);
    if (RESTART.has(e.code)) once.add(ACTION_RESTART);
  };
  const onKeyUp = (e) => pressed.delete(e.code);
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  return {
    isDown(action) {
      if (action === ACTION_CAST) return pressed.has('Space') || pressed.has('KeyC');
      if (action === ACTION_REEL) return pressed.has('KeyR') || pressed.has('ArrowUp') || pressed.has('KeyW');
      return false;
    },
    take(action) {
      if (once.delete(action)) return true;
      return false;
    },
    dispose() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
