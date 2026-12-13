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
    const f = world.fish[0];
    if (f) {
      f.state = 1;
      f.x = ROD.tipX;
      f.y = world.hookY;
      world.bite = f;
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 42;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalWorth = 128;
    return;
  }
}
