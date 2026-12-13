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
    down.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => down.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    isDown: (code) => down.has(code),
    isPressed: (code) => pressed.has(code),
    actions() {
      let a = 0;
      if (CAST.has(...[...pressed])) a |= ACTION_CAST;
      for (const c of pressed) if (CAST.has(c)) a |= ACTION_CAST;
      for (const c of pressed) if (REEL.has(c)) a |= ACTION_REEL;
      for (const c of pressed) if (SHOP.has(c)) a |= ACTION_SHOP;
      for (const c of pressed) if (UPGRADE.has(c)) a |= ACTION_UPGRADE;
      for (const c of pressed) if (START.has(c)) a |= ACTION_START;
      for (const c of pressed) if (RESTART.has(c)) a |= ACTION_RESTART;
      return a;
    },
    endFrame() { pressed.clear(); },
  };
}

export function endFrame(input) {
  input.endFrame();
}
