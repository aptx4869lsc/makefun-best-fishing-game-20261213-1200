import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 6, color: '#5a8f5a', size: 22 },
  { name: 'Catfish', value: 10, color: '#8a7a5a', size: 30 },
  { name: 'Gar', value: 18, color: '#6a8f7a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    caught: 0,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod.name,
    baitName: SHOP.bait.name,
    cast: false,
    hook: { x: ROD.tipX, y: ROD.tipY },
    fish: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.time = DAY_SECONDS;
  world.cast = false;
  world.fish = [];
  for (let i = 0; i < 6; i++) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      x: 200 + world.random() * 1040,
      y: 200 + world.random() * 500,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      state: FISH_STATE.IDLE,
      vx: (world.random() - 0.5) * 40,
      bite: 0,
    });
  }
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.actions & 16) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.actions & 32) { Object.assign(world, createWorld(1)); world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.actions & 4) world.state = STATE_PLAY;
    if (input.actions & 8) {
      if (world.money >= 40 && world.rod !== SHOP.rod2.name) { world.money -= 40; world.rod = SHOP.rod2.name; }
    }
    return;
  }

  world.time -= dt;
  if (world.time <= 0) {
    world.money -= DOCK_FEE;
    if (world.day >= MAX_DAY) { world.state = STATE_OVER; return; }
    world.day += 1;
    startDay(world);
    return;
  }

  if (input.actions & 1 && !world.cast) {
    world.cast = true;
    world.hook.x = ROD.tipX;
    world.hook.y = ROD.tipY;
  }

  if (world.cast) {
    const reel = (input.actions & 2) !== 0;
    const speed = reel ? -PLAYER.lineSpeed : PLAYER.lineSpeed * 0.6;
    world.hook.y += speed * dt;
    if (world.hook.y < ROD.tipY) { world.cast = false; world.hook.y = ROD.tipY; }

    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE) {
        f.x += f.vx * dt;
        if (f.x < 100 || f.x > 1340) f.vx *= -1;
        const d = Math.hypot(f.x - world.hook.x, f.y - world.hook.y);
        if (world.cast && d < f.size + 12) { f.state = FISH_STATE.BITING; f.bite = 1.1; }
      } else if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        if (reel && f.bite > 0) { f.state = FISH_STATE.HOOKED; }
        else if (f.bite <= 0) { f.state = FISH_STATE.ESCAPING; }
      } else if (f.state === FISH_STATE.HOOKED) {
        world.hook.x += (f.x - world.hook.x) * 0.2;
        world.hook.y += (f.y - world.hook.y) * 0.2;
        f.x = world.hook.x;
        f.y = world.hook.y;
        if (world.hook.y <= ROD.tipY + 10) {
          world.caught += 1;
          world.money += f.value;
          f.state = FISH_STATE.IDLE;
          f.x = 200 + world.random() * 1040;
          f.y = 200 + world.random() * 500;
        }
      } else if (f.state === FISH_STATE.ESCAPING) {
        f.y += 60 * dt;
        if (f.y > 700) { f.state = FISH_STATE.IDLE; f.y = 200 + world.random() * 500; }
      }
    }
  }

  if (input.actions & 4) { world.state = STATE_SHOP; }
}
