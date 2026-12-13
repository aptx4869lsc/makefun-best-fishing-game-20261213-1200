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
    world.cast = true;
    world.hook = { x: ROD.tipX + 40, y: FIELD.waterY + 180 };
    world.fish = [
      { x: 500, y: 300, size: 22, color: '#7fb3d5', state: 0 },
      { x: 760, y: 380, size: 30, color: '#d5a76b', state: 0 },
      { x: 640, y: 460, size: 18, color: '#9bd5a7', state: 1 },
    ];
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_PLAY;
    startDay(world);
    world.state = STATE_SHOP;
    world.shopList = [
      { name: 'Tackle Rod', price: 40 },
      { name: 'Crickets', price: 12 },
      { name: 'Minnows', price: 30 },
    ];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_PLAY;
    startDay(world);
    world.state = STATE_OVER;
    world.caught = 7;
    world.debt = 45;
    return;
  }
}
