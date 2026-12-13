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
    world.hook = { x: ROD.tipX + 26, y: FIELD.waterY + 120 };
    world.fish.push({ name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16, x: world.hook.x + 40, y: world.hook.y + 20, state: 1 });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = 30;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 3;
    world.caught = 7;
    world.money = 84;
    return;
  }
}
