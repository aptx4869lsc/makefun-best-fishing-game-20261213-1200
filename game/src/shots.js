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
    world.hookY = 420;
    world.fish.push({ x: ROD.tipX + 40, y: 420, size: 22, color: '#7fb3d5', state: 1, bite: 0.4 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    world.bait = 6;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 27;
    world.worth = 212;
    return;
  }
}
