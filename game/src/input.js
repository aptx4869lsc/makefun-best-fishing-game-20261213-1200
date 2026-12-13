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
  const down = new Set();
  const pressed = new Set();
  const state = { actions: 0 };

  function onKey(e) {
    if (e.repeat) return;
    if (e.type === 'keydown') {
      down.add(e.code);
      if (CAST.has(e.code)) pressed.add(ACTION_CAST);
      if (REEL.has(e.code)) pressed.add(ACTION_REEL);
      if (SHOP.has(e.code)) pressed.add(ACTION_SHOP);
      if (UPGRADE.has(e.code)) pressed.add(ACTION_UPGRADE);
      if (START.has(e.code)) pressed.add(ACTION_START);
      if (RESTART.has(e.code)) pressed.add(ACTION_RESTART);
    } else {
      down.delete(e.code);
    }
  }

  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);

  return {
    state,
    endFrame() { pressed.clear(); },
    take() {
      const a = pressed.values();
      let mask = 0;
      for (const v of a) mask |= v;
      return mask;
    },
  };
}
