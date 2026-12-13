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

let down = 0;
const pressed = new Set();

function onKey(e) {
  const code = e.code;
  if (code === 'Space' || code === 'Enter') e.preventDefault();
  if (e.type === 'keydown' && !e.repeat) pressed.add(code);
  if (CAST.has(code)) down |= ACTION_CAST;
  if (REEL.has(code)) down |= ACTION_REEL;
  if (SHOP.has(code)) down |= ACTION_SHOP;
  if (UPGRADE.has(code)) down |= ACTION_UPGRADE;
  if (START.has(code)) down |= ACTION_START;
  if (RESTART.has(code)) down |= ACTION_RESTART;
}

function onKeyUp(e) {
  const code = e.code;
  if (CAST.has(code)) down &= ~ACTION_CAST;
  if (REEL.has(code)) down &= ~ACTION_REEL;
  if (SHOP.has(code)) down &= ~ACTION_SHOP;
  if (UPGRADE.has(code)) down &= ~ACTION_UPGRADE;
  if (START.has(code)) down &= ~ACTION_START;
  if (RESTART.has(code)) down &= ~ACTION_RESTART;
}

export function createInput(target) {
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKeyUp);
  return {
    poll() {
      const p = down | Array.from(pressed).reduce((a, c) => {
        if (CAST.has(c)) a |= ACTION_CAST;
        if (REEL.has(c)) a |= ACTION_REEL;
        if (SHOP.has(c)) a |= ACTION_SHOP;
        if (UPGRADE.has(c)) a |= ACTION_UPGRADE;
        if (START.has(c)) a |= ACTION_START;
        if (RESTART.has(c)) a |= ACTION_RESTART;
        return a;
      }, 0);
      pressed.clear();
      return p;
    },
    dispose() {
      target.removeEventListener('keydown', onKey);
      target.removeEventListener('keyup', onKeyUp);
    },
  };
}
