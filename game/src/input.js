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
  const onKeyDown = (e) => {
    if (!e.repeat) pressed.add(e.code);
    down.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => down.delete(e.code);
  const onBlur = () => { down.clear(); };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('blur', onBlur);
  return {
    down: (code) => down.has(code),
    pressed: (code) => pressed.has(code),
    endFrame: () => pressed.clear(),
  };
}

export function actionOf(input, code) {
  if (CAST.has(code) && input.pressed(code)) return ACTION_CAST;
  if (REEL.has(code) && input.down(code)) return ACTION_REEL;
  if (SHOP.has(code) && input.pressed(code)) return ACTION_SHOP;
  if (UPGRADE.has(code) && input.pressed(code)) return ACTION_UPGRADE;
  if (START.has(code) && input.pressed(code)) return ACTION_START;
  if (RESTART.has(code) && input.pressed(code)) return ACTION_RESTART;
  return 0;
}
