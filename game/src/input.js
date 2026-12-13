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
  const state = { actions: 0, down: new Set() };
  const onKey = (e) => {
    const down = e.type === 'keydown';
    if (down) state.down.add(e.code); else state.down.delete(e.code);
    let a = 0;
    if (CAST.has(e.code)) a |= ACTION_CAST;
    if (REEL.has(e.code)) a |= ACTION_REEL;
    if (SHOP.has(e.code)) a |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) a |= ACTION_UPGRADE;
    if (START.has(e.code)) a |= ACTION_START;
    if (RESTART.has(e.code)) a |= ACTION_RESTART;
    if (down && a) { state.actions |= a; e.preventDefault(); }
  };
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);
  return {
    state,
    poll() { const a = state.actions; state.actions = 0; return a; },
    isDown(code) { return state.down.has(code); },
  };
}
