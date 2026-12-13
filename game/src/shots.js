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
    world.hook.x = ROD.tipX + 26;
    world.hook.y = 300;
    const f = world.fish[0];
    if (f) {
      f.state = 2;
      f.x = world.hook.x;
      f.y = world.hook.y;
      world.hook.fish = f;
    }
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 1;
    world.caught = 3;
    world.dayEarned = 45;
    world.money = 65;
    return;
  }
  startDay(world);
}
