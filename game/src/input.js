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
  const onKey = (e) => {
    if (e.repeat) return;
    const code = e.code;
    if (code === 'Space' || code.startsWith('Arrow')) e.preventDefault();
    if (e.type === 'keydown') {
      down.add(code);
      pressed.add(code);
    } else {
      down.delete(code);
    }
  };
  target.addEventListener('keydown', onKey);
  target.addEventListener('keyup', onKey);
  const mouse = { x: 0, y: 0, down: false, clicked: false };
  target.addEventListener('mousemove', (e) => {
    const r = target.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (FIELD.width / r.width);
    mouse.y = (e.clientY - r.top) * (FIELD.height / r.height);
  });
  target.addEventListener('mousedown', () => { mouse.down = true; mouse.clicked = true; });
  target.addEventListener('mouseup', () => { mouse.down = false; });
  return {
    actions() {
      let a = 0;
      if ([...CAST].some((k) => down.has(k))) a |= ACTION_CAST;
      if ([...REEL].some((k) => down.has(k))) a |= ACTION_REEL;
      if ([...SHOP].some((k) => down.has(k))) a |= ACTION_SHOP;
      if ([...UPGRADE].some((k) => down.has(k))) a |= ACTION_UPGRADE;
      if ([...START].some((k) => pressed.has(k))) a |= ACTION_START;
      if ([...RESTART].some((k) => pressed.has(k))) a |= ACTION_RESTART;
      return a;
    },
    clicks() {
      return mouse.clicked;
    },
    mouse,
    endFrame() {
      pressed.clear();
      mouse.clicked = false;
    },
  };
}

import { FIELD } from './config.js';
