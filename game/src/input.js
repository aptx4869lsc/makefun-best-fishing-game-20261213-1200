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

export function createInput() {
  const down = new Set();
  const pressed = new Set();
  const codes = { cast: CAST, reel: REEL, shop: SHOP, upgrade: UPGRADE, start: START, restart: RESTART };
  function onKey(e, add) {
    const set = codes[e.code];
    if (!set) return;
    e.preventDefault();
    if (add) { if (!down.has(e.code)) pressed.add(e.code); down.add(e.code); }
    else { down.delete(e.code); }
  }
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  return {
    down(action) { const set = codes[action]; for (const c of down) if (set.has(c)) return true; return false; },
    pressed(action) { const set = codes[action]; for (const c of pressed) if (set.has(c)) return true; return false; },
    endFrame() { pressed.clear(); },
  };
}
