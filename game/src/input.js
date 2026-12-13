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
    if (e.repeat) return;
    held.add(e.code);
    if (CAST.has(e.code)) pressed.add(ACTION_CAST);
    if (REEL.has(e.code)) pressed.add(ACTION_REEL);
    if (SHOP.has(e.code)) pressed.add(ACTION_SHOP);
    if (UPGRADE.has(e.code)) pressed.add(ACTION_UPGRADE);
    if (START.has(e.code)) pressed.add(ACTION_START);
    if (RESTART.has(e.code)) pressed.add(ACTION_RESTART);
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onMouseDown = (e) => {
    pressed.add(ACTION_CAST);
    if (e.button === 0) held.add('MouseLeft');
  };
  const onMouseUp = (e) => {
    if (e.button === 0) held.delete('MouseLeft');
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  return {
    held: () => held,
    pressed: () => pressed,
    endFrame() { pressed.clear(); },
  };
}
