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
    world.hook.y = ROD.tipY + world.hook.depth;
    world.hook.x = ROD.tipX + 40;
    const f = world.fish[0];
    if (f) { f.x = world.hook.x + 20; f.y = world.hook.y; }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayLog = [{ name: 'Bass', value: 9 }, { name: 'Perch', value: 5 }];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 9;
    return;
  }
}
