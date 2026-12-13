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
  const mouse = { x: 0, y: 0, down: false };

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { keys.delete(e.code); }
  function onMouseMove(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  }
  function onMouseDown(e) { mouse.down = true; pressed.add('Mouse' + e.button); onMouseMove(e); }
  function onMouseUp(e) { mouse.down = false; }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);

  return {
    keys, pressed, mouse,
    down(action) {
      if (action === ACTION_CAST) return CAST.some((k) => keys.has(k)) || mouse.down;
      if (action === ACTION_REEL) return REEL.some((k) => keys.has(k));
      return false;
    },
    hit(action) {
      if (action === ACTION_CAST) return CAST.some((k) => pressed.has(k)) || pressed.has('Mouse0');
      if (action === ACTION_REEL) return REEL.some((k) => pressed.has(k));
      if (action === ACTION_SHOP) return pressed.has('KeyB');
      if (action === ACTION_UPGRADE) return pressed.has('KeyU');
      if (action === ACTION_START) return START.some((k) => pressed.has(k));
      if (action === ACTION_RESTART) return RESTART.some((k) => pressed.has(k));
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
