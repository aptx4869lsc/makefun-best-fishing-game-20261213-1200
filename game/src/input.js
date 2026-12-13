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
const RESTART = new Set(['KeyP']);

export function createInput(canvas) {
  const held = Object.create(null);
  const pressed = Object.create(null);
  const codes = { cast: CAST, reel: REEL, shop: SHOP, upgrade: UPGRADE, start: START, restart: RESTART };

  function onKey(e) {
    const down = e.type === 'keydown';
    if (down && e.repeat) return;
    held[e.code] = down;
    if (down) pressed[e.code] = true;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  }
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);

  return {
    held: held,
    down(action) {
      for (const code of codes[action] || []) if (held[code]) return true;
      return false;
    },
    tap(action) {
      for (const code of codes[action] || []) if (pressed[code]) return true;
      return false;
    },
    endFrame() {
      for (const k in pressed) delete pressed[k];
    },
  };
}
