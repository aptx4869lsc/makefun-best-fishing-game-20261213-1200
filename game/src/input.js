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
const RESTART = new Set(['KeyN', 'Enter']);

export function createInput() {
  const pressed = new Set();
  const down = new Set();
  const state = { actions: 0 };
  const codeFor = (code) => {
    if (CAST.has(code)) return ACTION_CAST;
    if (REEL.has(code)) return ACTION_REEL;
    if (SHOP.has(code)) return ACTION_SHOP;
    if (UPGRADE.has(code)) return ACTION_UPGRADE;
    if (START.has(code)) return ACTION_START;
    if (RESTART.has(code)) return ACTION_RESTART;
    return 0;
  };
  const onKeyDown = (e) => {
    if (e.repeat) return;
    down.add(e.code);
    const a = codeFor(e.code);
    if (a) pressed.add(a);
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  const onBlur = () => { down.clear(); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  return {
    state,
    endFrame() { pressed.clear(); },
    isDown(action) { return state.actions & action; },
    consume(action) { if (pressed.has(action)) { pressed.delete(action); return true; } return false; },
    _down: down,
  };
}
