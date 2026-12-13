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
    world.fish = [];
    const f = {
      kind: { name: 'Bass', color: '#5d8aa8', size: 28 },
      x: 640, y: 300, vx: 20, state: 2, size: 28, color: '#5d8aa8',
      value: 9, name: 'Bass', wiggle: 1,
    };
    world.fish.push(f);
    world.hook.fish = f;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalCaught = 7;
    world.money = 84;
    return;
  }
}
