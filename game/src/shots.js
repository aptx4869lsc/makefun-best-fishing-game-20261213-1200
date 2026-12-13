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
    world.fish = [
      { x: 900, y: 420, kind: 2, state: 2, size: 30 },
      { x: 500, y: 300, kind: 0, state: 0, size: 16 },
      { x: 1180, y: 520, kind: 4, state: 0, size: 40 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 86;
    world.bait = 5;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.dayEarned = 41;
    world.money = 58;
    return;
  }
}
