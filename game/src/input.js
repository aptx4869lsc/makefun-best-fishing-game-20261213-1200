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
  const input = {
    actions: 0,
    mouseX: 0,
    mouseY: 0,
    mouseDown: false,
    endFrame() { input.actions = 0; },
  };
  const keys = new Set();
  const press = (code) => {
    if (CAST.has(code)) input.actions |= ACTION_CAST;
    if (REEL.has(code)) input.actions |= ACTION_REEL;
    if (SHOP.has(code)) input.actions |= ACTION_SHOP;
    if (UPGRADE.has(code)) input.actions |= ACTION_UPGRADE;
    if (START.has(code)) input.actions |= ACTION_START;
    if (RESTART.has(code)) input.actions |= ACTION_RESTART;
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    press(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys.delete(e.code); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { input.mouseDown = true; });
  canvas.addEventListener('mouseup', () => { input.mouseDown = false; });
  return input;
}
