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
    world.hookY = 300;
    world.fish = [
      { kind: { name: 'Bass', value: 9, color: '#5d8a4a', size: 28 }, x: 500, y: 280, state: 1, size: 28, value: 9, color: '#5d8a4a', biteTimer: 0, pullDir: 1 },
      { kind: { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 }, x: 700, y: 350, state: 0, size: 16, value: 3, color: '#7fb3d5', biteTimer: 0, pullDir: -1 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 42;
    world.money = 32;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.totalWorth = 284;
    return;
  }
}
