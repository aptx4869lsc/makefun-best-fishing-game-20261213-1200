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
  const input = { actions: 0, pointerDown: false };
  const map = { cast: CAST, reel: REEL, shop: SHOP, upgrade: UPGRADE, start: START, restart: RESTART };
  input.onKeyDown = (e) => {
    for (const [name, keys] of Object.entries(map)) {
      if (keys.has(e.code)) input.actions |= Object.values({ cast: ACTION_CAST, reel: ACTION_REEL, shop: ACTION_SHOP, upgrade: ACTION_UPGRADE, start: ACTION_START, restart: ACTION_RESTART })[name];
    }
  };
  input.endFrame = () => { input.actions = 0; };
  return input;
}
