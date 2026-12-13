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
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') e.preventDefault();
    down.add(e.code);
    pressed.add(e.code);
  };
  const onKeyUp = (e) => down.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    isDown: (codes) => codes.some((c) => down.has(c)),
    wasPressed: (codes) => codes.some((c) => pressed.has(c)),
    endFrame: () => pressed.clear(),
  };
}

export function actionOf(input, codes) {
  return codes.some((c) => input.wasPressed(codes)) ? true : false;
}
