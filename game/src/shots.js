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
    world.cast = true;
    world.hook.inWater = true;
    world.hook.y = 300;
    const f = world.fish[0];
    if (f) {
      f.state = 1;
      f.x = world.hook.x;
      f.y = world.hook.y;
      world.bite = f;
      world.biteTimer = 0.8;
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = world.fish.slice(0, 4);
    world.dayValue = world.caught.reduce((s, f) => s + f.value, 0);
    return;
  }
}
