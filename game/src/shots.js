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
    for (let i = 0; i < 3; i++) {
      world.fish.push({
        x: 300 + i * 200, y: 260 + (i % 2) * 40, size: 20 + i * 4,
        color: '#7fb3d5', state: 0, vx: 30, vy: 0,
      });
    }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.money = 55;
    world.caught = 7;
    world.owned = { rod: true, rod2: true, rod3: false, bait: true, bait2: false, license: false };
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 23;
    world.money = 12;
    world.paid = 210;
    return;
  }
  world.state = STATE_TITLE;
}
