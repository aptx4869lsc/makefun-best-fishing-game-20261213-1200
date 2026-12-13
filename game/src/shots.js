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
    world.hook.x = 700;
    world.hook.y = 300;
    world.fish.push({ x: 760, y: 300, size: 22, color: '#7fb3d5', state: 1, value: 5, kind: 'Bluegill' });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.dayEarned = 47;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.day = 8;
    world.caught = 23;
    world.totalEarned = 340;
    return;
  }
  world.state = STATE_TITLE;
}
