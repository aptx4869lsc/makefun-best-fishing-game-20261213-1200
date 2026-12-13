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

export function createInput(target) {
  const down = new Set();
  const pressed = new Set();
  const onKey = (e, isDown) => {
    const code = e.code;
    if (isDown && !down.has(code)) pressed.add(code);
    if (isDown) down.add(code); else down.delete(code);
    if (CAST.has(code) || REEL.has(code) || SHOP.has(code) || UPGRADE.has(code)) e.preventDefault();
  };
  target.addEventListener('keydown', (e) => onKey(e, true));
  target.addEventListener('keyup', (e) => onKey(e, false));
  return {
    down: (a) => {
      if (a === ACTION_CAST) return [...CAST].some((c) => down.has(c));
      if (a === ACTION_REEL) return [...REEL].some((c) => down.has(c));
      if (a === ACTION_SHOP) return [...SHOP].some((c) => down.has(c));
      if (a === ACTION_UPGRADE) return [...UPGRADE].some((c) => down.has(c));
      return false;
    },
    pressed: (a) => {
      if (a === ACTION_START) return [...START].some((c) => pressed.has(c));
      if (a === ACTION_RESTART) return [...START].some((c) => pressed.has(c));
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
