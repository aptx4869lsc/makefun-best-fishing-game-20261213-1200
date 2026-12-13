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
    world.hook = { x: ROD.tipX + 120, y: FIELD.waterY + 180 };
    world.fish = [
      { x: 500, y: 300, size: 22, color: '#7fb3d5', state: 0, vx: 30, vy: 0 },
      { x: 900, y: 420, size: 30, color: '#d5a76a', state: 0, vx: -25, vy: 0 },
      { x: 700, y: 520, size: 18, color: '#a7d5b3', state: 1, vx: 0, vy: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.dayValue = 41;
    return;
  }
}
