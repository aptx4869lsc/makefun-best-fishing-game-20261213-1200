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

let down = new Set();
let pressed = new Set();

export function createInput(target) {
  function onKey(e) {
    if (e.repeat) return;
    if (e.type === 'keydown') {
      down.add(e.code);
      pressed.add(e.code);
    } else {
      down.delete(e.code);
    }
  }
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);
  return {
    take() {
      const p = pressed;
      pressed = new Set();
      return { down, pressed: p };
    },
  };
}

export function actionFor(code) {
  if (CAST.has(code)) return ACTION_CAST;
  if (REEL.has(code)) return ACTION_REEL;
  if (SHOP.has(code)) return ACTION_SHOP;
  if (UPGRADE.has(code)) return ACTION_UPGRADE;
  if (START.has(code)) return ACTION_START;
  if (RESTART.has(code)) return ACTION_RESTART;
  return 0;
}
