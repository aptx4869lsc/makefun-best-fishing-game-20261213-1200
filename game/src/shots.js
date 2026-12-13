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
    world.hook.cast = true;
    world.hook.x = 700;
    world.hook.y = 420;
    world.fish.push({
      kind: { name: 'Bass', value: 9, color: '#5f8f5a', size: 28 },
      size: 30,
      x: 720,
      y: 430,
      vx: 0,
      state: 1,
      biteTimer: 0.8,
      pull: 0,
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.money = 34;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalValue = 87;
    world.day = 8;
    return;
  }
}
