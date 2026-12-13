import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind, seed) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.cast = true;
    world.hook = { x: ROD.tipX + 40, y: 260, vy: 0 };
    world.fish = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 500, y: 300, state: 1, size0: 16 },
      { name: 'Bass', value: 8, color: '#5a7d4a', size: 26, x: 900, y: 420, state: 2, size0: 26 },
      { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34, x: 700, y: 560, state: 0, size0: 34 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.dayValue = 96;
    return;
  }
}
