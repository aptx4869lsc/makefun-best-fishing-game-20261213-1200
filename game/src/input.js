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
  const pressed = new Set();
  const once = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    pressed.add(e.code);
    once.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
  };
  const onKeyUp = (e) => pressed.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    down(code) { return pressed.has(code); },
    pressedActions() {
      const a = ACTION_CAST | ACTION_REEL | ACTION_SHOP | ACTION_UPGRADE | ACTION_START | ACTION_RESTART;
      let out = 0;
      if (CAST.has(...[...once])) out |= ACTION_CAST;
      for (const code of once) {
        if (CAST.has(code)) out |= ACTION_CAST;
        if (REEL.has(code)) out |= ACTION_REEL;
        if (SHOP.has(code)) out |= ACTION_SHOP;
        if (UPGRADE.has(code)) out |= ACTION_UPGRADE;
        if (START.has(code)) out |= ACTION_START;
        if (RESTART.has(code)) out |= ACTION_RESTART;
      }
      once.clear();
      return out;
    },
  };
}
