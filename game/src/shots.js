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
    world.hook.cast = true;
    world.hook.depth = 180;
    world.hook.x = ROD.tipX;
    world.hook.y = FIELD.waterY + 180;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayCaught = ['Bass', 'Perch', 'Bluegill'];
    world.dayValue = 17;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalValue = 142;
    return;
  }
}
