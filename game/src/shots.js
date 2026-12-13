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
    world.hook.inWater = true;
    world.hook.x = ROD.tipX + 40;
    world.hook.y = 300;
    world.biteFish = { kind: { name: 'Bass', value: 9, color: '#5d6d7e', size: 28 }, state: 1, timer: 0.8, size: 28 };
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.money = 80;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [{ kind: { name: 'Catfish', value: 14, color: '#8e6b4c', size: 38 } }];
    return;
  }
}
