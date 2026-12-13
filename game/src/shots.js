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
    world.hook.depth = 300;
    world.fish = [
      { x: 760, y: 300, vx: 40, vy: 0, size: 22, kind: 0, state: 0, t: 0 },
      { x: 980, y: 520, vx: -30, vy: 0, size: 30, kind: 1, state: 0, t: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = MAX_DAY;
    world.caught = 14;
    world.money = 132;
    return;
  }
}

export { STEP, PLAYER, ROD, FIELD };
