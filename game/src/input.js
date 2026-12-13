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
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat) return;
    down.add(e.code);
    pressed.add(e.code);
    if (CAST.has(e.code) || REEL.has(e.code) || SHOP.has(e.code) || UPGRADE.has(e.code)) e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => down.delete(e.code);
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKeyUp);
  return {
    isDown: (code: string) => down.has(code),
    isPressed: (code: string) => pressed.has(code),
    endFrame() { pressed.clear(); },
  };
}

export function actionOf(input: { isDown: (c: string) => boolean; isPressed: (c: string) => boolean }, code: number) {
  if (code === ACTION_CAST) return input.isPressed('Space') || input.isPressed('KeyC');
  if (code === ACTION_REEL) return input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW');
  if (code === ACTION_SHOP) return input.isPressed('KeyB');
  if (code === ACTION_UPGRADE) return input.isPressed('KeyU');
  if (code === ACTION_START) return input.isPressed('Enter');
  if (code === ACTION_RESTART) return input.isPressed('KeyN');
  return false;
}
