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
    world.hook.cast = true;
    world.hook.x = 900;
    world.hook.y = 420;
    world.hook.fish = { x: 900, y: 420, size: 22, color: '#7fb3d5', state: 1 };
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 84;
    world.bait = 5;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.dayWorth = 214;
    world.caught = 37;
    world.best = 46;
    world.total = 1204;
    return;
  }
}
