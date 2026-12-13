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
    world.hookX = 640;
    world.hookY = 300;
    world.fish = [
      { x: 500, y: 250, size: 20, color: '#7fb3d5', state: 0, value: 3, name: 'Bluegill' },
      { x: 780, y: 320, size: 28, color: '#d5a76b', state: 0, value: 8, name: 'Bass' },
      { x: 640, y: 380, size: 34, color: '#c9a227', state: 1, value: 15, name: 'Crappie' },
    ];
    world.biting = true;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.shopItems = [
      { name: 'Cheap Rod', price: 0, owned: true },
      { name: 'Tackle Rod', price: 40, owned: false },
      { name: 'Fiberglass Rod', price: 120, owned: false },
      { name: 'Worms', price: 5, owned: true },
      { name: 'Minnows', price: 15, owned: false },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.totalEarned = 84;
    return;
  }
}
