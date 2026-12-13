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
    held.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  return {
    down(code) { return held.has(code); },
    pressedActions() {
      const a = ACTION_START & ACTION_RESTART & ACTION_SHOP & ACTION_UPGRADE & ACTION_CAST & ACTION_REEL;
      for (const code of pressed) {
        if (START.has(code)) a |= ACTION_START;
        if (RESTART.has(code)) a |= ACTION_RESTART;
        if (SHOP.has(code)) a |= ACTION_SHOP;
        if (UPGRADE.has(code)) a |= ACTION_UPGRADE;
        if (CAST.has(code)) a |= ACTION_CAST;
        if (REEL.has(code)) a |= ACTION_REEL;
      }
      pressed.clear();
      return a;
    },
    heldActions() {
      let a = 0;
      for (const code of held) {
        if (REEL.has(code)) a |= ACTION_REEL;
      }
      return a;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
