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
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => down.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    actions() {
      let a = 0;
      for (const code of pressed) {
        if (CAST.has(code)) a |= ACTION_CAST;
        if (REEL.has(code)) a |= ACTION_REEL;
        if (SHOP.has(code)) a |= ACTION_SHOP;
        if (UPGRADE.has(code)) a |= ACTION_UPGRADE;
        if (START.has(code)) a |= ACTION_START;
        if (RESTART.has(code)) a |= ACTION_RESTART;
      }
      pressed.clear();
      return a;
    },
    held() {
      let a = 0;
      if (down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW')) a |= ACTION_REEL;
      return a;
    },
    dispose() {
      removeEventListener('keydown', onKeyDown);
      removeEventListener('keyup', onKeyUp);
    },
  };
}
