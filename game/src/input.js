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
    const code = e.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown') e.preventDefault();
    if (!down.has(code)) pressed.add(code);
    down.add(code);
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);
  return {
    isDown: (codes) => codes.some((c) => down.has(c)),
    wasPressed: (codes) => codes.some((c) => pressed.has(c)),
    endFrame: () => pressed.clear(),
  };
}
