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
    world.hookY = 420;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.dayCaught = ['Bluegill', 'Perch'];
    world.dayEarned = 8;
    world.money = 23;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = ['Bluegill', 'Perch', 'Bass', 'Catfish', 'Bass', 'Perch'];
    world.money = 41;
    return;
  }
  startDay(world);
}
