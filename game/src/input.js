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
  const onKeyDown = (e) => {
    if (e.repeat) return;
    down.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => down.delete(e.code);
  const endFrame = () => pressed.clear();
  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', () => { down.clear(); pressed.clear(); });
  return {
    down, pressed, endFrame,
    action(code) {
      if (CAST.has(code)) return ACTION_CAST;
      if (REEL.has(code)) return ACTION_REEL;
      if (SHOP.has(code)) return ACTION_SHOP;
      if (UPGRADE.has(code)) return ACTION_UPGRADE;
      if (START.has(code)) return ACTION_START;
      if (RESTART.has(code)) return ACTION_RESTART;
      return 0;
    },
  };
}
