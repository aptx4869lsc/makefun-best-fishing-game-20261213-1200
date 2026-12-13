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
    world.hook.cast = true;
    world.hook.depth = 120;
    world.hook.x = ROD.tipX + 10;
    world.hook.y = ROD.tipY + 40 + 120;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.dayCaught = [
      { name: 'Bluegill', value: 3, size: 16 },
      { name: 'Bass', value: 9, size: 28 },
      { name: 'Pike', value: 16, size: 38 },
    ];
    return;
  }
}
