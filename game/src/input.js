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
  const onKey = (e, isDown) => {
    const code = e.code;
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
    if (isDown && !down.has(code)) pressed.add(code);
    if (isDown) down.add(code); else down.delete(code);
  };
  target.addEventListener('keydown', (e) => onKey(e, true));
  target.addEventListener('keyup', (e) => onKey(e, false));
  return {
    actions() {
      const a = down;
      return {
        cast: [...pressed].some((c) => CAST.has(c)) || down.has('Space'),
        reel: [...REEL].some((c) => down.has(c)),
        shop: [...pressed].some((c) => SHOP.has(c)),
        upgrade: [...pressed].some((c) => UPGRADE.has(c)),
        start: [...pressed].some((c) => START.has(c)),
        restart: [...pressed].some((c) => RESTART.has(c)),
      };
    },
    endFrame() { pressed.clear(); },
  };
}
