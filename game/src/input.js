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
const RESTART = new Set(['KeyR', 'Enter']);

export function createInput() {
  const pressed = new Set();
  const justPressed = new Set();
  const onKeyDown = (e) => {
    if (!pressed.has(e.code)) justPressed.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  };
  const onKeyUp = (e) => pressed.delete(e.code);
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    down(code) { return pressed.has(code); },
    pressedThisFrame(code) { return justPressed.has(code); },
    endFrame() { justPressed.clear(); },
    actions() {
      const a = {};
      for (const code of justPressed) {
        if (CAST.has(code)) a.cast = true;
        if (REEL.has(code)) a.reel = true;
        if (SHOP.has(code)) a.shop = true;
        if (UPGRADE.has(code)) a.upgrade = true;
        if (START.has(code)) a.start = true;
        if (RESTART.has(code)) a.restart = true;
      }
      return a;
    },
  };
}
