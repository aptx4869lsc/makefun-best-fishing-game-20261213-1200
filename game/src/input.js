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
  const held = new Set();
  const pressed = new Set();
  const onKeyDown = (e) => {
    if (e.repeat) return;
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  };
  const onKeyUp = (e) => { held.delete(e.code); };
  const onBlur = () => { held.clear(); };
  addEventListener('keydown', onKeyDown);
  addEventListener('keyup', onKeyUp);
  addEventListener('blur', onBlur);
  return {
    actions() {
      let a = 0;
      if (this.heldAny(CAST)) a |= ACTION_CAST;
      if (this.heldAny(REEL)) a |= ACTION_REEL;
      if (pressed.size) {
        if (this.anyIn(SHOP)) a |= ACTION_SHOP;
        if (this.anyIn(UPGRADE)) a |= ACTION_UPGRADE;
        if (this.anyIn(START)) a |= ACTION_START;
        if (this.anyIn(RESTART)) a |= ACTION_RESTART;
      }
      return a;
    },
    heldAny(set) { for (const c of set) if (held.has(c)) return true; return false; },
    anyIn(set) { for (const c of set) if (pressed.has(c)) return true; return false; },
    endFrame() { pressed.clear(); },
  };
}
