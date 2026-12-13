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
  const keys = new Set();
  const pressed = new Set();
  const released = new Set();
  const mouse = { x: 0, y: 0, down: false };
  const wheel = { delta: 0 };

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code)) e.preventDefault();
  }
  function onKeyUp(e) { keys.delete(e.code); released.add(e.code); }
  function onMouseMove(e) { mouse.x = e.clientX; mouse.y = e.clientY; }
  function onMouseDown(e) { mouse.down = true; pressed.add('Mouse' + e.button); }
  function onMouseUp(e) { mouse.down = false; released.add('Mouse' + e.button); }
  function onWheel(e) { wheel.delta += Math.sign(e.deltaY); e.preventDefault(); }

  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('mousemove', onMouseMove);
  addEventListener('mousedown', onMouseDown);
  addEventListener('mouseup', onMouseUp);
  addEventListener('wheel', onWheel, { passive: false });

  return {
    keys, mouse, wheel,
    down(code) { return keys.has(code); },
    justPressed(code) { return pressed.has(code); },
    justReleased(code) { return released.has(code); },
    action(code) {
      if (CAST.has(code)) return ACTION_CAST;
      if (REEL.has(code)) return ACTION_REEL;
      if (SHOP.has(code)) return ACTION_SHOP;
      if (UPGRADE.has(code)) return ACTION_UPGRADE;
      if (START.has(code)) return ACTION_START;
      if (RESTART.has(code)) return ACTION_RESTART;
      return 0;
    },
    endFrame() { pressed.clear(); released.clear(); wheel.delta = 0; },
  };
}
