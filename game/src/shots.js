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
      { x: 520, y: 260, vx: -30, vy: 0, size: 22, color: '#7fb3d5', state: 0 },
      { x: 820, y: 380, vx: 25, vy: 0, size: 30, color: '#e0a64e', state: 0 },
      { x: 640, y: 480, vx: -18, vy: 0, size: 18, color: '#8fd0a0', state: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 84;
    world.debt = 60;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.won = true;
    world.caught = 14;
    world.coins = 120;
    return;
  }
}
