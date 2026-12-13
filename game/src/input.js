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
    mouse: { x: 0, y: 0, down: false },
    endFrame() { this.actions = 0; },
  };
  const map = (e) => {
    if (CAST.has(e.code)) input.actions |= ACTION_CAST;
    if (REEL.has(e.code)) input.actions |= ACTION_REEL;
    if (SHOP.has(e.code)) input.actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) input.actions |= ACTION_UPGRADE;
    if (START.has(e.code)) input.actions |= ACTION_START;
    if (RESTART.has(e.code)) input.actions |= ACTION_RESTART;
  };
  window.addEventListener('keydown', (e) => { map(e); if (e.code === 'Space') e.preventDefault(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { input.mouse.down = true; input.actions |= ACTION_CAST; });
  canvas.addEventListener('mouseup', () => { input.mouse.down = false; });
  return input;
}
