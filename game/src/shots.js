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
    world.hook.inWater = true;
    world.hook.x = 400;
    world.hook.y = 300;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 45;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.time = DAY_SECONDS;
    world.caught = [{ name: 'Bass', value: 9, size: 28 }];
    return;
  }
}
