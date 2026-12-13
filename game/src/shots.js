import { FIELD, PLAYER, ROD, STEP } from './config.js';
import { STATE_OVER, STATE_PLAY, STATE_TITLE, createWorld, step, startDay } from './world.js';

export function stageShot(world, kind) {
  if (kind === 'start') {
    world.state = STATE_TITLE;
    return;
  }
  if (kind === 'play') {
    world.state = STATE_PLAY;
    world.time = 12;
    world.hook.active = true;
    world.hook.x = 700; world.hook.y = 300;
    const f = world.fish[0];
    if (f) { f.state = 1; f.bite = 0.8; world.hook.fish = f; }
    return;
  }
  if (kind === 'end') {
    world.state = STATE_OVER;
    world.caught.push('Bass', 'Catfish', 'Perch');
    world.money = 48;
    return;
  }
}
