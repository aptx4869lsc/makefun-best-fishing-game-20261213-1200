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
    world.hook = { x: ROD.tipX + 40, y: 260 };
    world.fish = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 500, y: 300, state: 1, vx: 30, vy: 0 },
      { name: 'Bass', value: 9, color: '#4f7d5a', size: 26, x: 900, y: 420, state: 2, vx: -20, vy: 10 },
      { name: 'Catfish', value: 15, color: '#6b5b4a', size: 34, x: 300, y: 520, state: 0, vx: 40, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.shopItems = [
      { name: 'Tackle Rod — 40 coins', price: 40 },
      { name: 'Greenheart Rod — 120 coins', price: 120 },
      { name: 'Crickets — 5 coins', price: 5 },
      { name: 'Minnows — 12 coins', price: 12 },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.value = 214;
    world.caught = 37;
    return;
  }
}
