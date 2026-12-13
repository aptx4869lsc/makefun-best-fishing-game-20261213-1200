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
    world.hookY = 400;
    world.hooked = world.fish[0];
    if (world.hooked) world.hooked.state = 2;
    world.message = 'A Largemouth is on!';
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caughtValue = 312;
    world.day = 9;
    return;
  }
}
