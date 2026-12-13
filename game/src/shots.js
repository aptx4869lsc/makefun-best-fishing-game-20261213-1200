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
    const f = world.fish.find((x) => x.state === 0) || world.fish[0];
    if (f) { f.state = 1; f.biteTimer = 0.8; f.pullX = 30; f.pullY = 20; }
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalValue = 47;
    world.log = [
      'Day 1: caught Bluegill (+3)',
      'Day 1: caught Perch (+5)',
      'Day 2: caught Bass (+9)',
      'Day 2: caught Pike (+14)',
      'Day 3: caught Catfish (+22)',
    ];
    return;
  }
}
