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
    world.hookX = 620;
    world.hookY = 420;
    world.fish = [
      { x: 500, y: 300, size: 22, color: '#7fb3d5', state: 0 },
      { x: 760, y: 520, size: 34, color: '#e0a34c', state: 0 },
      { x: 900, y: 260, size: 18, color: '#9ad1a0', state: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 23;
    world.coins = 64;
    return;
  }
  world.state = STATE_PLAY;
}
