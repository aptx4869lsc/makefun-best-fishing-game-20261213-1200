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
  const held = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    const code = e.code;
    if (CAST.has(code)) pressed.add(ACTION_CAST);
    if (REEL.has(code)) held.add(ACTION_REEL);
    if (SHOP.has(code)) pressed.add(ACTION_SHOP);
    if (UPGRADE.has(code)) pressed.add(ACTION_UPGRADE);
    if (START.has(code)) pressed.add(ACTION_START);
    if (RESTART.has(code)) pressed.add(ACTION_RESTART);
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => {
    if (REEL.has(e.code)) held.delete(ACTION_REEL);
  };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    consumePressed() { const p = pressed; pressed = new Set(); return p; },
    isHeld(action) { return held.has(action); },
    dispose() { removeEventListener('keydown', onKeyDown); removeEventListener('keyup', onKeyUp); },
  };
}
