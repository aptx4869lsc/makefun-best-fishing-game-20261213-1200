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
  const codes = { cast: CAST, reel: REEL, shop: SHOP, upgrade: UPGRADE, start: START, restart: RESTART };

  function onKey(e) {
    const code = e.code;
    if (e.type === 'keydown') {
      if (!down.has(code)) pressed.add(code);
      down.add(code);
    } else {
      down.delete(code);
    }
  }

  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);

  return {
    down,
    pressed,
    endFrame() { pressed.clear(); },
    action(name) {
      const set = codes[name];
      if (!set) return false;
      for (const code of set) if (pressed.has(code)) return true;
      return false;
    },
    held(name) {
      const set = codes[name];
      if (!set) return false;
      for (const code of set) if (down.has(code)) return true;
      return false;
    },
  };
}
