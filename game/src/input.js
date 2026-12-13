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
  const onKey = (e) => {
    if (e.repeat) return;
    if (CAST.has(e.code)) pressed.add(ACTION_CAST);
    if (REEL.has(e.code)) pressed.add(ACTION_REEL);
    if (SHOP.has(e.code)) pressed.add(ACTION_SHOP);
    if (UPGRADE.has(e.code)) pressed.add(ACTION_UPGRADE);
    if (START.has(e.code)) pressed.add(ACTION_START);
    if (RESTART.has(e.code)) pressed.add(ACTION_RESTART);
    down.add(e.code);
    e.preventDefault();
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);
  return {
    pressed() { const p = pressed; pressed = new Set(); return p; },
    isDown(code) { return down.has(code); },
    dispose() { removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); },
  };
}

let pressed = new Set();
