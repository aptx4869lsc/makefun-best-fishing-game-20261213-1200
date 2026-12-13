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
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onBlur = () => held.clear();
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('blur', onBlur);
  return {
    held: () => held,
    pressed: () => pressed,
    endFrame() { pressed.clear(); },
  };
}

export function readActions(input) {
  const actions = 0;
  const codes = input.pressed();
  if (codes.has('Space') || codes.has('KeyC')) actions |= ACTION_CAST;
  if (codes.has('KeyR') || codes.has('ArrowUp') || codes.has('KeyW')) actions |= ACTION_REEL;
  if (codes.has('KeyB')) actions |= ACTION_SHOP;
  if (codes.has('KeyU')) actions |= ACTION_UPGRADE;
  if (codes.has('Enter')) actions |= ACTION_START;
  if (codes.has('KeyN')) actions |= ACTION_RESTART;
  return actions;
}
