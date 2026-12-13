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
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    if (e.code === 'Tab') e.preventDefault();
    if (e.type === 'keydown') {
      if (!down.has(e.code)) pressed.add(e.code);
      down.add(e.code);
    } else {
      down.delete(e.code);
    }
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  canvas.addEventListener('mousedown', () => pressed.add('Mouse'));
  return {
    isDown: (codes) => codes.some((c) => down.has(c)),
    wasPressed: (codes) => codes.some((c) => pressed.has(c)),
    endFrame: () => pressed.clear(),
  };
}
