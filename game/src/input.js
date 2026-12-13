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
  const onKey = (e, isDown) => {
    const code = e.code;
    if (isDown) {
      if (!down.has(code)) pressed.add(code);
      down.add(code);
    } else {
      down.delete(code);
    }
    if (CAST.has(code) || REEL.has(code) || SHOP.has(code) || UPGRADE.has(code) || START.has(code) || RESTART.has(code)) {
      e.preventDefault();
    }
  };
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  return {
    down,
    pressed,
    take: () => {
      const p = pressed;
      pressed = new Set();
      return p;
    },
    action: (p, mask) => {
      for (const code of p) {
        if (mask === ACTION_CAST && CAST.has(code)) return true;
        if (mask === ACTION_REEL && REEL.has(code)) return true;
        if (mask === ACTION_SHOP && SHOP.has(code)) return true;
        if (mask === ACTION_UPGRADE && UPGRADE.has(code)) return true;
        if (mask === ACTION_START && START.has(code)) return true;
        if (mask === ACTION_RESTART && RESTART.has(code)) return true;
      }
      return false;
    },
  };
}
