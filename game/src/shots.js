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
    world.hookX = 700;
    world.hookY = 300;
    world.fish = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 680, y: 290, state: 1, vx: 0, vy: 0 },
      { name: 'Bass', value: 8, color: '#5a7a3a', size: 28, x: 900, y: 400, state: 0, vx: 0, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    world.shopItems = [
      { name: 'Tackle Rod', price: 40, key: '1' },
      { name: 'Crickets', price: 12, key: '2' },
      { name: 'Lake Map', price: 30, key: '3' },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.earned = 54;
    world.money = 74;
    return;
  }
}
