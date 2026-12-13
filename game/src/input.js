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

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const onKey = (e, isDown) => {
    const code = e.code;
    if (isDown && !down.has(code)) pressed.add(code);
    if (isDown) down.add(code); else down.delete(code);
    if (CAST.has(code) || REEL.has(code) || SHOP.has(code) || START.has(code)) e.preventDefault();
  };
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  const mouse = { x: 0, y: 0, down: false };
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  return {
    down: () => down,
    pressed: () => pressed,
    mouse,
    endFrame() { pressed.clear(); },
  };
}
