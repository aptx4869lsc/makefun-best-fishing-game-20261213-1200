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
    world.hook.down = true;
    world.hook.y = 300;
    world.fish.push({
      kind: { name: 'Bass', value: 9, color: '#5d6d7e', size: 28 },
      x: 660, y: 310, vx: 40, state: 1, size: 28, pull: 0, biteDelay: 0,
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.caught = [{ name: 'Bass', value: 9 }, { name: 'Bluegill', value: 3 }];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    return;
  }
}
