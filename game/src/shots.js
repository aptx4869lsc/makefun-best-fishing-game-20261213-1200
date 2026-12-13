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
    world.fish.push({ x: PLAYER.x + 40, y: 300, size: 22, color: '#7fb3d5', state: 2, value: 5 });
    return;
  }
  if (kind === 'shop') {
    startDay(world, 1);
    world.state = STATE_SHOP;
    world.money = 80;
    return;
  }
  if (kind === 'end') {
    startDay(world, 1);
    world.state = STATE_OVER;
    world.caught = 7;
    world.money = 42;
    return;
  }
  world.state = STATE_TITLE;
}
