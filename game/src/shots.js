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
    world.hook.x = 700;
    world.hook.y = 400;
    world.fish.push({ x: 760, y: 400, kindIdx: 0, state: 1, size: 18 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 54;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.won = true;
    world.earnings = 214;
    return;
  }
}
