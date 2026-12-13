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
    world.hooked = {
      name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16,
      x: PLAYER.x, y: world.hookY, state: 2,
    };
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 85;
    world.caught = 4;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = 2;
    world.money = 6;
    return;
  }
  world.state = STATE_TITLE;
}
