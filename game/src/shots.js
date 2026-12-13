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
    world.hook.y = ROD.tipY + 30 + world.hook.depth;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [{ name: 'Sturgeon', value: 40 }, { name: 'Bass', value: 9 }];
    world.log = [{ name: 'Sturgeon', value: 40, day: 1 }, { name: 'Bass', value: 9, day: 1 }];
    return;
  }
}
