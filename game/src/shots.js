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
    world.hook = { x: ROD.tipX + 40, y: FIELD.waterY + 120 };
    world.fish = [
      { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: 700, y: 260, state: 1, vx: 0, vy: 0 },
      { name: 'Bass', value: 8, color: '#5a7d4a', size: 26, x: 820, y: 340, state: 2, vx: 0, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    world.day = 3;
    world.caught = 7;
    world.bestDay = 60;
    world.shopList = [
      { name: 'Tackle Rod', price: 40, owned: false },
      { name: 'Crickets', price: 15, owned: false },
      { name: 'Graphite Rod', price: 120, owned: false },
      { name: 'Minnows', price: 45, owned: false },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 5;
    world.caught = 23;
    world.bestDay = 92;
    return;
  }
  world.state = STATE_PLAY;
}
