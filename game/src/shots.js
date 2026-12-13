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
    world.hookX = 700;
    world.hookY = 300;
    const f = {
      name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16,
      x: 690, y: 300, state: 1, biteTimer: 0.4, pull: 0,
    };
    world.fish = [f];
    world.biteFlash = 1;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.caught = [{ name: 'Bluegill', value: 3 }, { name: 'Bass', value: 9 }];
    world.totalEarned = 12;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalEarned = 74;
    return;
  }
}
