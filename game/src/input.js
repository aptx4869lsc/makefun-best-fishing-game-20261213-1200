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
  const pressed = new Set();
  const down = new Set();
  const onKey = (e: KeyboardEvent, on: boolean) => {
    const code = e.code;
    if (on) { down.add(code); pressed.add(code); } else { down.delete(code); }
    if (CAST.has(code) || REEL.has(code)) e.preventDefault();
  };
  addEventListener('keydown', (e) => onKey(e, true));
  addEventListener('keyup', (e) => onKey(e, false));
  return {
    down(code: string) { return down.has(code); },
    take() {
      const p = pressed;
      pressed = new Set();
      return p;
    },
  };
}

export function actionFromCodes(codes: Set<string>): number {
  let a = 0;
  if (codes.has('Space') || codes.has('KeyC')) a |= ACTION_CAST;
  if (codes.has('KeyR') || codes.has('ArrowUp') || codes.has('KeyW')) a |= ACTION_REEL;
  if (codes.has('KeyB')) a |= ACTION_SHOP;
  if (codes.has('KeyU')) a |= ACTION_UPGRADE;
  if (codes.has('Enter')) a |= ACTION_START;
  if (codes.has('KeyN')) a |= ACTION_RESTART;
  return a;
}
