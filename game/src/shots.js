import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.cast = true;
    world.line = 0.4;
    world.hooked = { name: 'Bass', value: 9, color: '#5a7d4a', size: 28, state: 1, timer: 0.5 };
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 80;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.dayWorth = 47;
    world.debt = 18;
    return;
  }
}
