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
    endFrame() { this.actions = 0; },
  };
  const map = (e) => {
    const set = CAST.has(e.code) ? ACTION_CAST
      : REEL.has(e.code) ? ACTION_REEL
      : SHOP.has(e.code) ? ACTION_SHOP
      : UPGRADE.has(e.code) ? ACTION_UPGRADE
      : START.has(e.code) ? ACTION_START
      : RESTART.has(e.code) ? ACTION_RESTART : 0;
    if (set) { input.actions |= set; e.preventDefault(); }
  };
  window.addEventListener('keydown', map);
  canvas.addEventListener('mousedown', (e) => { input.mouseDown = true; input.actions |= ACTION_CAST; });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  return input;
}
