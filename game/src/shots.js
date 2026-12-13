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
    world.hookDepth = 180;
    world.fish.push({ x: PLAYER.x + 60, y: FIELD.waterY + 200, size: 22, color: '#7fb3d5', state: 1, value: 5 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.coins = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 14;
    world.earned = 120;
    return;
  }
  world.state = STATE_TITLE;
}
