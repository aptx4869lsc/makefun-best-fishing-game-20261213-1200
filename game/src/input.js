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
  const down = (e) => {
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code)) e.preventDefault();
  };
  const up = (e) => held.delete(e.code);
  const blur = () => held.clear();
  addEventListener('keydown', down);
  addEventListener('keyup', up);
  addEventListener('blur', blur);
  return {
    held: () => held,
    pressed: () => pressed,
    endFrame: () => pressed.clear(),
  };
}
