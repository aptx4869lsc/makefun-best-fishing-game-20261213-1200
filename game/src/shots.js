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
    world.fish = [
      { x: 420, y: 260, size: 22, color: '#7fb3d5', state: 0, vx: 30, vy: 0 },
      { x: 760, y: 380, size: 30, color: '#e0a060', state: 0, vx: -24, vy: 0 },
      { x: 900, y: 220, size: 18, color: '#9ad1a0', state: 0, vx: 18, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 84;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.coins = 96;
    return;
  }
}
