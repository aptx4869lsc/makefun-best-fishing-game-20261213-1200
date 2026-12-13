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
const RESTART = new Set(['KeyP']);

export function createInput() {
  const down = new Set();
  const pressed = new Set();
  const onKey = (e) => {
    const code = e.code;
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
    if (e.type === 'keydown') {
      if (!down.has(code)) pressed.add(code);
      down.add(code);
    } else if (e.type === 'keyup') {
      down.delete(code);
    }
  };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener('mousedown', (e) => { mouse.down = true; mouse.clicked = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
  return {
    isDown: (codes) => codes.some((c) => down.has(c)),
    isPressed: (codes) => codes.some((c) => pressed.has(c)),
    mouse,
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
