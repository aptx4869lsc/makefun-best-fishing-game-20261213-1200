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
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    if (e.repeat) return;
    const code = e.code;
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
    if (down.has(code)) return;
    down.add(code);
    pressed.add(code);
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('mousedown', () => { mouse.down = true; mouse.clicked = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  return {
    down, pressed, mouse,
    isDown(action) {
      if (action === ACTION_CAST) return CAST.has([...down][0] ?? '');
      return false;
    },
    justPressed(action) {
      if (action === ACTION_CAST) return [...pressed].some((c) => CAST.has(c));
      if (action === ACTION_REEL) return [...pressed].some((c) => REEL.has(c));
      if (action === ACTION_SHOP) return [...pressed].some((c) => SHOP.has(c));
      if (action === ACTION_UPGRADE) return [...pressed].some((c) => UPGRADE.has(c));
      if (action === ACTION_START) return [...pressed].some((c) => START.has(c));
      if (action === ACTION_RESTART) return [...pressed].some((c) => RESTART.has(c));
      return false;
    },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
