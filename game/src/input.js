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
  const keys = new Set();
  const mouse = { x: 0, y: 0, down: false };
  let actions = 0;

  function onKey(e) {
    if (e.code === 'Space' || e.code === 'Enter') e.preventDefault();
    if (e.type === 'keydown') keys.add(e.code); else keys.delete(e.code);
    if (CAST.has(e.code)) actions |= ACTION_CAST;
    if (REEL.has(e.code)) actions |= ACTION_REEL;
    if (SHOP.has(e.code)) actions |= ACTION_SHOP;
    if (UPGRADE.has(e.code)) actions |= ACTION_UPGRADE;
    if (START.has(e.code)) actions |= ACTION_START;
    if (RESTART.has(e.code)) actions |= ACTION_RESTART;
  }

  function onMouse(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    if (e.type === 'mousedown') { mouse.down = true; actions |= ACTION_CAST; }
    if (e.type === 'mouseup') mouse.down = false;
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  canvas.addEventListener('mousedown', onMouse);
  canvas.addEventListener('mousemove', onMouse);
  canvas.addEventListener('mouseup', onMouse);

  return {
    get actions() { return actions; },
    get mouse() { return mouse; },
    endFrame() { actions = 0; },
  };
}
