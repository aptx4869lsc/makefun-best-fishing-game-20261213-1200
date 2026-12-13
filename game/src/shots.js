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
    world.fish = [
      { x: 600, y: 260, size: 20, color: '#7fb3d5', state: 0, vx: 20, vy: 0 },
      { x: 820, y: 380, size: 28, color: '#5aa17a', state: 0, vx: -15, vy: 0 },
      { x: 760, y: 500, size: 16, color: '#d5a05a', state: 0, vx: 10, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.shopItems = [
      { name: 'Tackle Rod', price: 40, desc: 'pull x1.35' },
      { name: 'Copper Rod', price: 120, desc: 'pull x1.8' },
      { name: 'Minnows x5', price: 15, desc: 'more bites' },
      { name: 'Crickets x5', price: 35, desc: 'best bait' },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.won = true;
    world.dayEarned = 87;
    world.caught = 23;
    return;
  }
}
