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
    world.hook.x = ROD.tipX;
    world.hook.y = 420;
    const f = world.fish[0];
    if (f) { f.state = 1; f.x = world.hook.x; f.y = world.hook.y; }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayEarned = 34;
    world.money = 49;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalEarned = 212;
    world.caught = world.fish.slice(0, 5);
    return;
  }
}
