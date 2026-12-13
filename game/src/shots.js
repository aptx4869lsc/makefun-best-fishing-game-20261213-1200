import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind, seed) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.cast = true;
    world.hook.x = ROD.tipX;
    world.hook.y = 420;
    for (const fish of world.fish) {
      fish.state = 0;
      fish.x = 200 + Math.random() * 1000;
      fish.y = 250 + Math.random() * 400;
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalCaught = 14;
    world.totalValue = 96;
    return;
  }
}
