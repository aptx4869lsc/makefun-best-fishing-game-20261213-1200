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
    world.hookX = ROD.tipX + 40;
    world.hookY = 420;
    world.fish.push({
      x: world.hookX + 30, y: world.hookY + 20, size: 22, color: '#7fb3d5',
      state: 1, vx: 0, vy: 0, kind: 0, value: 3,
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 14;
    world.dayWorth = 96;
    return;
  }
}
