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
  const held = Object.create(null);
  const pressed = Object.create(null);
  const state = { held, pressed, actions: 0 };

  function onKeyDown(event) {
    if (event.repeat) return;
    held[event.code] = true;
    if (CAST.has(event.code)) state.actions |= ACTION_CAST;
    if (REEL.has(event.code)) state.actions |= ACTION_REEL;
    if (SHOP.has(event.code)) state.actions |= ACTION_SHOP;
    if (UPGRADE.has(event.code)) state.actions |= ACTION_UPGRADE;
    if (START.has(event.code)) state.actions |= ACTION_START;
    if (event.code === 'KeyQ') state.actions |= ACTION_RESTART;
  }

  function onKeyUp(event) {
    held[event.code] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  return state;
}

export function endFrame(state) {
  state.actions = 0;
}
