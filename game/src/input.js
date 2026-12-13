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
    const code = e.code;
    if (code === 'Tab' || code === 'Space') e.preventDefault();
    if (!down.has(code)) pressed.add(code);
    down.add(code);
  };
  const onUp = (e) => { down.delete(e.code); };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onUp);
  return {
    down: () => down,
    pressed: () => pressed,
    endFrame: () => pressed.clear(),
    actions() {
      const a = 0;
      if ([...pressed].some((c) => CAST.has(c))) return a | ACTION_CAST;
      if ([...pressed].some((c) => START.has(c))) return a | ACTION_START;
      if ([...pressed].some((c) => RESTART.has(c))) return a | ACTION_RESTART;
      if ([...pressed].some((c) => SHOP.has(c))) return a | ACTION_SHOP;
      if ([...pressed].some((c) => UPGRADE.has(c))) return a | ACTION_UPGRADE;
      if ([...down].some((c) => REEL.has(c))) return a | ACTION_REEL;
      return a;
    },
  };
}
