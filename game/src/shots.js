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
    world.hookY = FIELD.waterY + 120;
    world.fish = [
      { x: PLAYER.x - 60, y: world.hookY + 40, size: 22, color: '#7fb3d5', state: 1, value: 5 },
      { x: PLAYER.x + 80, y: world.hookY + 90, size: 30, color: '#5a8fbf', state: 0, value: 8 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.earned = 62;
    return;
  }
}
