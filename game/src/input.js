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
  const onKey = (e, isDown) => {
    const code = e.code;
    if (isDown) {
      if (!down.has(code)) pressed.add(code);
      down.add(code);
    } else {
      down.delete(code);
    }
    if (CAST.has(code) || REEL.has(code)) e.preventDefault();
  };
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  canvas.addEventListener('mousedown', () => { pressed.add('MouseLeft'); down.add('MouseLeft'); });
  addEventListener('mouseup', () => { down.delete('MouseLeft'); });
  return {
    isDown(action) {
      if (action === ACTION_CAST) return [...CAST].some((c) => down.has(c)) || down.has('MouseLeft');
      if (action === ACTION_REEL) return [...REEL].some((c) => down.has(c));
      return false;
    },
    pressed(action) {
      if (action === ACTION_START) return [...START].some((c) => pressed.has(c));
      if (action === ACTION_RESTART) return [...RESTART].some((c) => pressed.has(c));
      if (action === ACTION_SHOP) return [...SHOP].some((c) => pressed.has(c));
      if (action === ACTION_UPGRADE) return [...UPGRADE].some((c) => pressed.has(c));
      if (action === ACTION_CAST) return [...CAST].some((c) => pressed.has(c)) || pressed.has('MouseLeft');
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
