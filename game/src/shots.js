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
    world.hook.x = ROD.tipX + 40;
    world.hook.y = 300;
    world.fish = [
      { x: 500, y: 260, size: 22, color: '#7fb3d5', state: 1, kind: 'Bluegill', value: 3 },
      { x: 900, y: 340, size: 30, color: '#c98a5a', state: 2, kind: 'Bass', value: 8 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.won = true;
    world.day = 8;
    world.money = 214;
    world.caught = ['Bluegill', 'Bass', 'Catfish', 'Trout'];
    return;
  }
}
