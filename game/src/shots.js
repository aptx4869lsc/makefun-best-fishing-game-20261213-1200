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
    world.hook.x = 760;
    world.hook.y = 420;
    world.fish.push({ name: 'Bluegill', value: 3, color: '#7fb3d5', size: 18, x: 780, y: 430, state: 1, vx: 0, vy: 0 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.shopItems = [
      { name: 'Tackle Rod', price: 40, pullMul: 1.35 },
      { name: 'Copper Rod', price: 120, pullMul: 1.8 },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.dayEarned = 214;
    return;
  }
}
