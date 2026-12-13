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
const RESTART = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, down: false };

  function onKeyDown(e) {
    if (!e.repeat) pressed.add(e.code);
    keys.add(e.code);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  }
  function onKeyUp(e) { keys.delete(e.code); }
  function onMouseMove(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  }
  function onMouseDown(e) { mouse.down = true; pressed.add('MouseLeft'); onMouseMove(e); }
  function onMouseUp(e) { mouse.down = false; }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    mouse,
    isDown(code) { return keys.has(code); },
    takeActions() {
      const a = [];
      if (pressed.has('Space') || pressed.has('KeyC')) a.push(ACTION_CAST);
      if (keys.has('KeyR') || keys.has('ArrowUp') || keys.has('KeyW')) a.push(ACTION_REEL);
      if (pressed.has('KeyB')) a.push(ACTION_SHOP);
      if (pressed.has('KeyU')) a.push(ACTION_UPGRADE);
      if (pressed.has('Enter')) a.push(ACTION_START);
      if (pressed.has('KeyP') || pressed.has('Escape')) a.push(ACTION_RESTART);
      pressed.clear();
      return a;
    },
  };
}
