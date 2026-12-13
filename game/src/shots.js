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
    world.hook.x = 640;
    world.hook.y = 300;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.coins = 120;
    return;
  }
}
