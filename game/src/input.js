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
    down.add(e.code);
    pressed.add(e.code);
  };
  const onUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onUp);
  return {
    actions() {
      let a = 0;
      if (pressedHas(pressed, CAST)) a |= ACTION_CAST;
      if (down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW')) a |= ACTION_REEL;
      if (pressedHas(pressed, SHOP)) a |= ACTION_SHOP;
      if (pressedHas(pressed, UPGRADE)) a |= ACTION_UPGRADE;
      if (pressedHas(pressed, START)) a |= ACTION_START;
      if (pressedHas(pressed, RESTART)) a |= ACTION_RESTART;
      return a;
    },
    endFrame() { pressed.clear(); },
  };
}

function pressedHas(set, codes) {
  for (const c of codes) if (set.has(c)) return true;
  return false;
}
