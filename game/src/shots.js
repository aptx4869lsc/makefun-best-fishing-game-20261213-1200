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
    world.hook.y = 420;
    world.hook.x = 700;
    world.fish = [
      { x: 640, y: 380, vx: 30, vy: 0, size: 22, kind: 0, state: 0, value: 3, color: '#7fb3d5', t: 0 },
      { x: 780, y: 500, vx: -24, vy: 0, size: 30, kind: 1, state: 0, value: 8, color: '#5aa469', t: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 0;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = MAX_DAY;
    world.caught = 12;
    world.coins = 210;
    return;
  }
}
