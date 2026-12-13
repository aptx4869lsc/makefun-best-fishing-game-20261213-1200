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
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  const endFrame = () => { pressed.clear(); };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return { down, pressed, endFrame };
}

export function readActions(input) {
  const has = (set) => [...set].some((c) => input.pressed.has(c));
  const held = (set) => [...set].some((c) => input.down.has(c));
  const actions = 0;
  if (has(START)) actions |= ACTION_START;
  if (has(RESTART)) actions |= ACTION_RESTART;
  if (has(CAST)) actions |= ACTION_CAST;
  if (held(REEL)) actions |= ACTION_REEL;
  if (has(SHOP)) actions |= ACTION_SHOP;
  if (has(UPGRADE)) actions |= ACTION_UPGRADE;
  return actions;
}
