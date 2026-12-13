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
    for (let i = 0; i < 4; i++) {
      world.fish.push({
        x: 300 + i * 180, y: 260 + (i % 2) * 60, size: 18 + i * 4,
        color: '#7fb3d5', state: 0, value: 3,
      });
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 9;
    world.day = 3;
    return;
  }
  world.state = STATE_TITLE;
}
