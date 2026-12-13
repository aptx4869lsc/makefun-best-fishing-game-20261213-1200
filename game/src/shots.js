import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_TITLE, cast, createWorld, hookFish, reel, step, startDay } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.active = true;
    world.hook.depth = 200;
    world.hook.x = 700;
    world.hook.y = 300;
    const f = world.fish[0];
    if (f) { f.x = 700; f.y = 300; hookFish(world, f); }
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalValue = 96;
    return;
  }
}
