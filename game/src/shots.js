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
    world.hooked = world.fish[0];
    world.hooked.state = 2;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.caught = [world.fish[0], world.fish[1]];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.money = 120;
    return;
  }
}
