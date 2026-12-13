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
  const map = (e) => {
    if (CAST.has(e.code)) return ACTION_CAST;
    if (REEL.has(e.code)) return ACTION_REEL;
    if (SHOP.has(e.code)) return ACTION_SHOP;
    if (UPGRADE.has(e.code)) return ACTION_UPGRADE;
    if (START.has(e.code)) return ACTION_START;
    if (RESTART.has(e.code)) return ACTION_RESTART;
    return 0;
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    input.actions |= map(e);
  });
  window.addEventListener('keyup', (e) => { input.actions &= ~map(e); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { input.down = true; input.actions |= ACTION_CAST; });
  window.addEventListener('mouseup', () => { input.down = false; });
  return input;
}
