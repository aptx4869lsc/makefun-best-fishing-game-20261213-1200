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
    const blocked = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (blocked.includes(e.code)) e.preventDefault();
    if (isDown && !down.has(e.code)) pressed.add(e.code);
    if (isDown) down.add(e.code); else down.delete(e.code);
  };
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  return {
    actions() {
      let a = 0;
      if (pressed.size && [...pressed].some((c) => CAST.has(c))) a |= ACTION_CAST;
      if (down.size && [...down].some((c) => REEL.has(c))) a |= ACTION_REEL;
      if (pressed.size && [...pressed].some((c) => SHOP.has(c))) a |= ACTION_SHOP;
      if (pressed.size && [...pressed].some((c) => UPGRADE.has(c))) a |= ACTION_UPGRADE;
      if (pressed.size && [...pressed].some((c) => START.has(c))) a |= ACTION_START;
      if (pressed.size && [...pressed].some((c) => RESTART.has(c))) a |= ACTION_RESTART;
      pressed.clear();
      return a;
    },
    actionsDown() {
      let a = 0;
      if ([...down].some((c) => REEL.has(c))) a |= ACTION_REEL;
      return a;
    },
  };
}
