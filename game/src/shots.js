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
    world.hookY = 300;
    world.fish = [
      { x: 500, y: 260, size: 20, color: '#7fb3d5', state: 0 },
      { x: 780, y: 340, size: 28, color: '#f4a261', state: 0 },
      { x: 640, y: 300, size: 16, color: '#e76f51', state: 2 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 85;
    world.caught = 7;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 23;
    world.coins = 140;
    return;
  }
}
