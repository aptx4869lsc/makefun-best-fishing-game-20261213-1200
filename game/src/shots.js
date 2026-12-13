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
    world.hookY = 340;
    world.hookTarget = 620;
    world.fish.forEach((f, i) => {
      f.x = 200 + i * 130;
      f.y = 260 + (i % 3) * 120;
    });
    return;
  }
  if (kind === 'shop') {
    world.state = STATE_SHOP;
    world.day = 2;
    world.dayValue = 34;
    world.money = 49;
    world.caught = ['Bluegill', 'Crappie', 'Bass'];
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.bestDay = 58;
    world.caught = ['Bluegill', 'Crappie', 'Bass', 'Catfish', 'Gar', 'Sturgeon'];
    return;
  }
}
