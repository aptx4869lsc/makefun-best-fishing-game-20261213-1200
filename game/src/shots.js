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
    world.hook.x = 760;
    world.hook.y = 320;
    world.fish.push({ x: 820, y: 340, size: 22, color: '#7fb3d5', state: 1, bite: 0.4 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 30;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.time = 90;
    world.day = 8;
    world.caught = 47;
    world.money = 312;
  }
}
