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
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  };
  const onUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onUp);
  return {
    down: (action) => {
      if (action === ACTION_CAST) return CAST;
      if (action === ACTION_REEL) return REEL;
      if (action === ACTION_SHOP) return SHOP;
      if (action === ACTION_UPGRADE) return UPGRADE;
      if (action === ACTION_START) return START;
      if (action === ACTION_RESTART) return RESTART;
      return new Set();
    },
    held: (action) => {
      const codes = action === ACTION_CAST ? CAST : action === ACTION_REEL ? REEL : action === ACTION_SHOP ? SHOP : action === ACTION_UPGRADE ? UPGRADE : action === ACTION_START ? START : action === ACTION_RESTART ? RESTART : new Set();
      for (const c of codes) if (down.has(c)) return true;
      return false;
    },
    pressed: (action) => {
      const codes = action === ACTION_CAST ? CAST : action === ACTION_REEL ? REEL : action === ACTION_SHOP ? SHOP : action === ACTION_UPGRADE ? UPGRADE : action === ACTION_START ? START : action === ACTION_RESTART ? RESTART : new Set();
      for (const c of codes) if (pressed.has(c)) return true;
      return false;
    },
    endFrame: () => pressed.clear(),
  };
}

export { ACTION_CAST, ACTION_REEL, ACTION_SHOP, ACTION_UPGRADE, ACTION_START, ACTION_RESTART };
