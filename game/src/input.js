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
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  const mouse = { x: 0, y: 0, down: false };
  const onMouseMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  const onMouseDown = (e) => { mouse.down = true; pressed.add('Mouse' + e.button); };
  const onMouseUp = () => { mouse.down = false; };
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  return {
    mouse,
    isDown(code) { return held.has(code); },
    isPressed(code) { return pressed.has(code); },
    anyPressed(set) { for (const c of set) if (pressed.has(c)) return true; return false; },
    endFrame() { pressed.clear(); },
  };
}
