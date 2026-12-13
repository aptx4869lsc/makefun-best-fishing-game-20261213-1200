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
    if (e.repeat) return;
    if (CAST.has(e.code) || REEL.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
    if (!down.has(e.code)) pressed.add(e.code);
    down.add(e.code);
  };
  const onKeyUp = (e) => { down.delete(e.code); };
  const onBlur = () => { down.clear(); };
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);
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
    pressed: (action) => {
      const set = this.down(action);
      for (const code of [...pressed]) if (set.has(code)) return true;
      return false;
    },
    endFrame: () => { pressed.clear(); },
    dispose: () => {
      target.removeEventListener('keydown', onKey);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('blur', onBlur);
    },
  };
}
