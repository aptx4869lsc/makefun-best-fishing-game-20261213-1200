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
    world.hook.active = true;
    world.hook.depth = 120;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 120;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 34;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.dayWorth = 41;
    world.totalWorth = 41;
    world.caught = [{ name: 'Bass', value: 14, size: 30 }, { name: 'Catfish', value: 22, size: 38 }];
    return;
  }
}
