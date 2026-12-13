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
  const held = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onMouseDown = (e) => { pressed.add('Mouse' + e.button); held.add('Mouse' + e.button); };
  const onMouseUp = (e) => held.delete('Mouse' + e.button);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  return {
    held: new Set([...CAST, ...REEL, ...SHOP, ...UPGRADE, ...START, ...RESTART].map(() => 0)),
    actions() {
      const a = 0;
      if (pressedHas(pressed, CAST)) a |= ACTION_CAST;
      if (pressedHas(pressed, REEL)) a |= ACTION_REEL;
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
