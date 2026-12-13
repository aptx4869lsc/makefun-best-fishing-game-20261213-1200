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
    world.hook.x = 700;
    world.hook.y = 300;
    world.fish.push({ name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 700, y: 300, state: 2, vx: 0, vy: 0, biteTimer: 0 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.shopItems = [
      { name: 'Tackle Rod', price: 40 },
      { name: 'Crickets (5)', price: 15 },
      { name: 'Minnows (5)', price: 45 },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 23;
    world.money = 120;
    return;
  }
}
