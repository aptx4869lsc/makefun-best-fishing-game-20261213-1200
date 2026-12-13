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
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    down.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => { down.delete(e.code); };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  return {
    isDown(code: string) { return down.has(code); },
    isPressed(code: string) { return pressed.has(code); },
    endFrame() { pressed.clear(); },
  };
}
