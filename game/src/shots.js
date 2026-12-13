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
    world.hook.x = 900;
    world.hook.y = 420;
    world.hook.sinking = false;
    world.fish.push({
      x: 900, y: 420, size: 22, kind: 0,
      state: 1, stateTime: 0, vx: 0, vy: 0, pull: 0,
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.won = true;
    world.caught = 14;
    world.money = 96;
    return;
  }
}
