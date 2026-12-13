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
    world.hookDepth = 300;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.coins = 85;
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_PLAY;
    world.time = 0;
    world.caught = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
      { name: 'Bass', value: 8, color: '#5d8a4a', size: 26 },
      { name: 'Catfish', value: 15, color: '#6b5a4a', size: 34 },
    ];
    world.state = STATE_OVER;
    return;
  }
}
