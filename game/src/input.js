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
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
    held.add(e.code);
    pressed.add(e.code);
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onBlur = () => held.clear();
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('blur', onBlur);
  return {
    held: () => held,
    pressed: () => pressed,
    endFrame() { pressed.clear(); },
  };
}

export function testAction(input, code) {
  return input.pressed().has(code) || input.held().has(code);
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
