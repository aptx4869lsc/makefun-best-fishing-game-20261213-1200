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
    world.hook.depth = 220;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + world.hook.depth;
    const f = world.fish[0];
    if (f) { f.x = world.hook.x; f.y = world.hook.y + 4; f.state = 1; }
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayEarned = 34;
    world.money = 49;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [
      { name: 'Bluegill', value: 3, size: 18 },
      { name: 'Bass', value: 9, size: 27 },
      { name: 'Catfish', value: 14, size: 33 },
    ];
    world.money = 88;
    return;
  }
}
