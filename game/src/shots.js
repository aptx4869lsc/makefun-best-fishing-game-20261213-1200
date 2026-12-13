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
    world.hook.x = 640;
    world.hook.y = 300;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [{ kind: { name: 'Bass', value: 9, color: '#4d6d5e', size: 28 }, size: 28 }];
    world.total = 9;
    return;
  }
}
