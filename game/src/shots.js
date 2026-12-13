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
    world.hook.y = ROD.tipY + 200;
    const f = world.fish[0];
    f.state = 2;
    f.x = world.hook.x;
    f.y = world.hook.y;
    world.hook.fish = f;
    world.message = 'Hooked! Reel it in!';
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [world.fish[0], world.fish[1]];
    world.totalWeight = world.caught.reduce((s, f) => s + f.size, 0);
    world.money = 84;
    world.message = 'Day 1 done: $84, 2 fish, 62cm';
    return;
  }
}
