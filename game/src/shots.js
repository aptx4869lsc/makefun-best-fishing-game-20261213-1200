import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_TITLE, cast, createWorld, reel, step } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.active = true;
    world.hook.x = 520;
    world.hook.y = 300;
    const f = world.fish[0];
    if (f) { f.state = 2; f.x = 520; f.y = 300; world.hook.caught = f; }
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 4;
    world.caughtValue = 78;
    world.money = 130;
    return;
  }
}
