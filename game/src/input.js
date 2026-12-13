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
  const input = {
    actions: 0,
    down: new Set(),
    endFrame() { input.actions = 0; },
    onKeyDown(e) {
      if (e.repeat) return;
      input.down.add(e.code);
      if (CAST.has(e.code)) input.actions |= ACTION_CAST;
      if (REEL.has(e.code)) input.actions |= ACTION_REEL;
      if (SHOP.has(e.code)) input.actions |= ACTION_SHOP;
      if (UPGRADE.has(e.code)) input.actions |= ACTION_UPGRADE;
      if (START.has(e.code)) input.actions |= ACTION_START;
      if (RESTART.has(e.code)) input.actions |= ACTION_RESTART;
    },
    onKeyUp(e) { input.down.delete(e.code); },
  };
  window.addEventListener('keydown', input.onKeyDown);
  window.addEventListener('keyup', input.onKeyUp);
  return input;
}
