import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.active = true;
    world.hook.x = ROD.tipX + 40;
    world.hook.y = 260;
    world.fish.forEach((f) => { f.state = 0; });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.log = [{ day: 1, name: 'Bass', value: 12 }, { day: 1, name: 'Perch', value: 5 }];
    return;
  }
}
