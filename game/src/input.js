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
    if (e.repeat) return;
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  };
  const onKeyUp = (e) => down.delete(e.code);
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);
  return {
    actions() {
      let a = 0;
      if (pressed.has('Space') || pressed.has('KeyC')) a |= ACTION_CAST;
      if (down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW')) a |= ACTION_REEL;
      if (pressed.has('KeyB')) a |= ACTION_SHOP;
      if (pressed.has('KeyU')) a |= ACTION_UPGRADE;
      if (pressed.has('Enter')) a |= ACTION_START;
      if (pressed.has('KeyN')) a |= ACTION_RESTART;
      return a;
    },
    endFrame() { pressed.clear(); },
  };
}
