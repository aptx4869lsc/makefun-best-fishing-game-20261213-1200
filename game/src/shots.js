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
    world.hook.x = ROD.tipX;
    world.hook.y = FIELD.waterY + 120;
    for (let i = 0; i < 3; i++) step(world, STEP, 0);
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 34;
    world.totalWorth = 88;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalWorth = 240;
    world.day = 8;
    return;
  }
}
