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

export function createInput(target) {
  const pressed = new Set();
  const justPressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    pressed.add(e.code);
    justPressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => pressed.delete(e.code);
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  return {
    down(code) { return pressed.has(code); },
    pressedActions() {
      const a = ACTION_START | ACTION_RESTART;
      for (const code of justPressed) {
        if (CAST.has(code)) a |= ACTION_CAST;
        if (REEL.has(code)) a |= ACTION_REEL;
        if (SHOP.has(code)) a |= ACTION_SHOP;
        if (UPGRADE.has(code)) a |= ACTION_UPGRADE;
        if (START.has(code)) a |= ACTION_START;
        if (RESTART.has(code)) a |= ACTION_RESTART;
      }
      justPressed.clear();
      return a;
    },
  };
}
