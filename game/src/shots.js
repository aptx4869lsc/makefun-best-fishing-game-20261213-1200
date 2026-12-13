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
      { x: 500, y: 260, size: 22, color: '#7fb3d5', state: 0 },
      { x: 780, y: 340, size: 30, color: '#d59a4e', state: 0 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.caught = 4;
    world.earned = 38;
    world.money = 28;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.caught = 7;
    world.earned = 41;
    world.money = -9;
    return;
  }
}
