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
  const onKeyUp = (e) => down.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    down,
    pressed,
    endFrame() { pressed.clear(); },
  };
}

export function readActions(input) {
  const a = 0;
  if (has(input.pressed, START)) return a | ACTION_START;
  if (has(input.pressed, RESTART)) return a | ACTION_RESTART;
  if (has(input.pressed, CAST)) return a | ACTION_CAST;
  if (has(input.pressed, REEL)) return a | ACTION_REEL;
  if (has(input.pressed, SHOP)) return a | ACTION_SHOP;
  if (has(input.pressed, UPGRADE)) return a | ACTION_UPGRADE;
  return a;
}

function has(set, list) {
  for (const k of list) if (set.has(k)) return true;
  return false;
}
