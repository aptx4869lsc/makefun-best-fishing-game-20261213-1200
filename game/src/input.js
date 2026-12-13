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
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => keys.delete(e.code);
  const onClick = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.x = x; mouse.y = y; mouse.down = true; mouse.clicked = true;
  };
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  };
  const mouse = { x: 640, y: 360, down: false, clicked: false };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onClick);
  canvas.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', () => { mouse.down = false; });
  return {
    mouse,
    isDown(code) { return keys.has(code); },
    wasPressed(code) { return pressed.has(code); },
    anyPressed(set) { for (const c of set) if (pressed.has(c)) return true; return false; },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
