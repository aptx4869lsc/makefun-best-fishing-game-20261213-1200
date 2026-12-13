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
  const state = { cast: false, reel: false, shop: false, upgrade: false, start: false, restart: false };
  const down = (e) => {
    if (CAST.has(e.code)) { state.cast = true; e.preventDefault(); }
    if (REEL.has(e.code)) { state.reel = true; e.preventDefault(); }
    if (SHOP.has(e.code)) { state.shop = true; e.preventDefault(); }
    if (UPGRADE.has(e.code)) { state.upgrade = true; e.preventDefault(); }
    if (START.has(e.code)) { state.start = true; e.preventDefault(); }
    if (RESTART.has(e.code)) { state.restart = true; e.preventDefault(); }
  };
  const up = (e) => {
    if (CAST.has(e.code)) state.cast = false;
    if (REEL.has(e.code)) state.reel = false;
    if (SHOP.has(e.code)) state.shop = false;
    if (UPGRADE.has(e.code)) state.upgrade = false;
    if (START.has(e.code)) state.start = false;
    if (RESTART.has(e.code)) state.restart = false;
  };
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  return state;
}
