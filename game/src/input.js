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
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    if (e.repeat) return;
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || e.code === 'Space') e.preventDefault();
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  const onMouseDown = () => { pressed.add('Mouse0'); down.add('Mouse0'); };
  const onMouseUp = () => { down.delete('Mouse0'); };
  canvas.addEventListener('keydown', onKey);
  canvas.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.tabIndex = 0;
  canvas.focus();
  return {
    held(action) {
      if (action === ACTION_CAST) return down.has('Space') || down.has('KeyC') || down.has('Mouse0');
      if (action === ACTION_REEL) return down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW');
      return false;
    },
    pressed(action) {
      if (action === ACTION_CAST) return pressed.has('Space') || pressed.has('KeyC') || pressed.has('Mouse0');
      if (action === ACTION_SHOP) return pressed.has('KeyB');
      if (action === ACTION_UPGRADE) return pressed.has('KeyU');
      if (action === ACTION_START) return pressed.has('Enter');
      if (action === ACTION_RESTART) return pressed.has('KeyN');
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
