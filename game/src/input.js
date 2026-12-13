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
const RESTART = new Set(['KeyQ']);

export function createInput() {
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    if (e.repeat) return;
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  };
  const onUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onUp);
  return {
    isDown: (code) => down.has(code),
    isPressed: (code) => pressed.has(code),
    endFrame: () => pressed.clear(),
  };
}

export function actionOf(input, code) {
  if (input.isPressed(code)) {
    if (CAST.has(code)) return ACTION_CAST;
    if (REEL.has(code)) return ACTION_REEL;
    if (SHOP.has(code)) return ACTION_SHOP;
    if (UPGRADE.has(code)) return ACTION_UPGRADE;
    if (START.has(code)) return ACTION_START;
    if (RESTART.has(code)) return ACTION_RESTART;
  }
  return 0;
}
