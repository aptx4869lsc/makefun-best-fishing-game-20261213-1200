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
      { kind: { name: 'Bass', color: '#4f7a5a' }, size: 28, x: 640, y: 320, vx: 0, state: 1, biteT: 0.8, pull: 0, value: 9 },
      { kind: { name: 'Perch', color: '#d9a441' }, size: 20, x: 500, y: 420, vx: 20, state: 0, biteT: 0, pull: 0, value: 5 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayWorth = 34;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.total = 61;
    return;
  }
}
