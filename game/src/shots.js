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
    world.fish.push({ x: 760, y: 320, size: 22, color: '#7fb3d5', state: 1 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 12;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.caught = 7;
    world.money = 0;
    return;
  }
  world.state = STATE_TITLE;
}
