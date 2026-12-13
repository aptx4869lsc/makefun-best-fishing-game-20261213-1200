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
    world.hook.cast = true;
    world.hook.depth = 80;
    world.hook.y = FIELD.waterY + 40 + world.hook.depth;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [{ kind: { name: 'Bass' }, value: 9 }];
    world.caughtValue = 9;
    world.message = 'Day 1: caught 1 fish, worth $9. Dock fee $10.';
    return;
  }
}
