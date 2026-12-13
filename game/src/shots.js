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
    world.hookX = 700;
    world.hookY = 300;
    world.fish = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 680, y: 290, state: 1 },
      { name: 'Catfish', value: 9, color: '#5d6d7e', size: 26, x: 760, y: 360, state: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 84;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.dayWorth = 41;
    return;
  }
}
