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

export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    if (CAST.has(e.code)) pressed.add(ACTION_CAST);
    if (REEL.has(e.code)) held.add(ACTION_REEL);
    if (SHOP.has(e.code)) pressed.add(ACTION_SHOP);
    if (UPGRADE.has(e.code)) pressed.add(ACTION_UPGRADE);
    if (START.has(e.code)) pressed.add(ACTION_START);
    if (RESTART.has(e.code)) pressed.add(ACTION_RESTART);
    if (e.code === 'KeyB' || e.code === 'KeyU' || e.code === 'Enter' || e.code === 'KeyP') e.preventDefault();
  };
  const onKeyUp = (e) => {
    if (REEL.has(e.code)) held.delete(ACTION_REEL);
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  return {
    held() { return held; },
    pressed() { return pressed; },
    endFrame() { pressed.clear(); },
  };
}
