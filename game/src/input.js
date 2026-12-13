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

export function createInput() {
  const keys = new Set();
  const pressed = new Set();
  const state = { actions: 0 };

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code)) state.actions |= ACTION_CAST;
    if (REEL.has(e.code)) state.actions |= ACTION_REEL;
    if (SHOP.has(e.code)) state.actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) state.actions |= ACTION_UPGRADE;
    if (START.has(e.code)) state.actions |= ACTION_START | ACTION_RESTART;
  }
  function onKeyUp(e) { keys.delete(e.code); }

  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);

  return {
    state,
    isDown(code) { return keys.has(code); },
    endFrame() { pressed.clear(); state.actions = 0; },
  };
}
