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

export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || START.has(e.code)) e.preventDefault();
  };
  const onKeyUp = (e) => held.delete(e.code);
  const onBlur = () => held.clear();
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  const mouse = { x: 0, y: 0, down: false };
  const canvas = document.getElementById('game');
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  };
  canvas.addEventListener('mousemove', toLocal);
  canvas.addEventListener('mousedown', (e) => { toLocal(e); mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  return {
    held, mouse,
    actions() {
      const a = pressed;
      if (a.has('Space') || a.has('KeyC')) a.add(ACTION_CAST);
      if (a.has('KeyR') || a.has('ArrowUp') || a.has('KeyW')) a.add(ACTION_REEL);
      if (a.has('KeyB')) a.add(ACTION_SHOP);
      if (a.has('KeyU')) a.add(ACTION_UPGRADE);
      if (a.has('Enter')) a.add(ACTION_START);
      if (a.has('KeyN')) a.add(ACTION_RESTART);
      return a;
    },
    endFrame() { pressed.clear(); },
  };
}
