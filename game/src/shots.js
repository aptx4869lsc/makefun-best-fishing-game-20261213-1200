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
    world.fish.push({ x: 690, y: 290, size: 22, color: '#7fb3d5', state: 2, vx: 0, vy: 0, kind: 0, value: 3 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    world.caught = 4;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 9;
    world.money = 120;
    world.cast = false;
    return;
  }
}
