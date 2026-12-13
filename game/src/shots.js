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
    world.hook.depth = 120;
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
    const f = world.fish[0];
    if (f) { f.state = 2; f.x = world.hook.x; f.y = world.hook.y; }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.total = 87;
    return;
  }
}
