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
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = ['Bluegill', 'Perch', 'Bass'];
    world.totalValue = 17;
    return;
  }
}
