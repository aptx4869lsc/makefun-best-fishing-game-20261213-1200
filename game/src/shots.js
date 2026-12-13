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
    world.hook.depth = 200;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 200;
    const f = world.fish[0];
    if (f) { f.state = 1; f.x = world.hook.x; f.y = world.hook.y; }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.dayCaught = ['Bluegill', 'Perch'];
    world.dayEarned = 8;
    world.log = [{ day: 1, caught: ['Bluegill', 'Perch'], earned: 8, fee: 10 }];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalEarned = 142;
    return;
  }
}
