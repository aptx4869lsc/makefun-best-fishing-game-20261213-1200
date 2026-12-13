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
  const codes = { cast: CAST, reel: REEL, shop: SHOP, upgrade: UPGRADE, start: START, restart: RESTART };

  function onKey(e) {
    const isDown = e.type === 'keydown';
    if (isDown && e.repeat) return;
    if (isDown) pressed.add(e.code); else down.delete(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code) || START.has(e.code) || RESTART.has(e.code)) {
      e.preventDefault();
    }
  }

  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);
  target.addEventListener('blur', () => { down.clear(); });

  return {
    actions() {
      let a = 0;
      for (const name in codes) if (codes[name].has([...pressed][0])) a |= codes[name];
      return a;
    },
    held() {
      let a = 0;
      for (const name in codes) if ([...codes[name]].some((c) => down.has(c))) a |= codes[name];
      return a;
    },
    endFrame() { pressed.clear(); },
  };
}
