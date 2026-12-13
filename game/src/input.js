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

export function createInput(target) {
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
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);
  return {
    isDown(action) {
      const set = action === ACTION_CAST ? CAST : action === ACTION_REEL ? REEL
        : action === ACTION_SHOP ? SHOP : action === ACTION_UPGRADE ? UPGRADE
        : action === ACTION_START ? START : RESTART;
      for (const code of down) if (set.has(code)) return true;
      return false;
    },
    pressed(action) {
      const set = action === ACTION_CAST ? CAST : action === ACTION_REEL ? REEL
        : action === ACTION_SHOP ? SHOP : action === ACTION_UPGRADE ? UPGRADE
        : action === ACTION_START ? START : RESTART;
      for (const code of pressed) if (set.has(code)) return true;
      return false;
    },
    endFrame() { pressed.clear(); },
  };
}
