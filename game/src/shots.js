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
    world.fish = [];
    for (let i = 0; i < 4; i++) {
      world.fish.push({
        kind: { name: 'Bass', value: 8, color: '#5d8aa8', size: 24 },
        x: 300 + i * 180, y: 300 + (i % 2) * 120,
        vx: 30, state: 0, size: 24, value: 8, color: '#5d8aa8', name: 'Bass', biteAt: 0,
      });
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 120;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 9;
    world.caught = [];
    world.money = 340;
    return;
  }
}
