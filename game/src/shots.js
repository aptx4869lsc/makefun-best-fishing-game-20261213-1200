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
    world.fish.push({ state: 2, x: PLAYER.x, y: 300, size: 22, color: '#7fb3d5', value: 5, name: 'Bluegill' });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 30;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 7;
    world.money = 84;
    world.day = 3;
    return;
  }
}
