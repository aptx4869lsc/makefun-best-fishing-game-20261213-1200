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
    world.hookTarget = 300;
    world.hooked = null;
    world.biteTimer = 0.01;
    for (let i = 0; i < 3; i++) step(world, STEP, 0);
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 27;
    world.dayCaught = 4;
    world.dayValue = 32;
    world.money = 47;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalValue = 214;
    return;
  }
}
