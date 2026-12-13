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
    world.hook.depth = 120;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY + 40 + 120;
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.time = DAY_SECONDS;
    world.money = 85;
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught = [
      { kind: { name: 'Bass' }, value: 9 },
      { kind: { name: 'Catfish' }, value: 14 },
      { kind: { name: 'Gar' }, value: 22 },
    ];
    world.money = 120;
    return;
  }
}

const DAY_SECONDS = 90;
