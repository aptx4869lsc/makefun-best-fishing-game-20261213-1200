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
    down: false,
    endFrame() { this.actions = 0; },
  };
  function onKey(e) {
    if (e.repeat) return;
    if (CAST.has(e.code)) input.actions |= ACTION_CAST;
    if (REEL.has(e.code)) input.actions |= ACTION_REEL;
    if (SHOP.has(e.code)) input.actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) input.actions |= ACTION_UPGRADE;
    if (START.has(e.code)) input.actions |= ACTION_START;
    if (RESTART.has(e.code)) input.actions |= ACTION_RESTART;
  }
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    input.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
  }
  function onMouseDown(e) { input.down = true; onMouseMove(e); }
  function onMouseUp(e) { input.down = false; }
  window.addEventListener('keydown', onKey);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  return input;
}
