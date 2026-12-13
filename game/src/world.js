import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#9fd08a', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8c9', size: 28 },
  { name: 'Pike', value: 16, color: '#5f8f6a', size: 38 },
  { name: 'Gar', value: 24, color: '#8fbfa0', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    best: 0,
    dayWorth: 0,
    total: 0,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    hook: { x: ROD.tipX, y: ROD.tipY + 20, cast: false, fish: null },
    fish: [],
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 200 + world.random() * 1040,
    y: 200 + world.random() * 480,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
  });
}

export function startDay(world) {
  world.time = DAY_SECONDS;
  world.dayWorth = 0;
  world.hook.cast = false;
  world.hook.fish = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function nextDay(world) {
  world.money -= DOCK_FEE;
  world.total += world.dayWorth - DOCK_FEE;
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
  world.state = STATE_PLAY;
}

export function step(world, actions, dt) {
  if (world.state === STATE_TITLE) {
    if (actions & 16) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & 32) { Object.assign(world, createWorld(1)); world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & 8) {
      if (world.money >= SHOP.rod2.price && world.rod !== SHOP.rod2) { world.money -= SHOP.rod2.price; world.rod = SHOP.rod2; }
      else if (world.money >= SHOP.rod3.price && world.rod !== SHOP.rod3) { world.money -= SHOP.rod3.price; world.rod = SHOP.rod3; }
    }
    if (actions & 4) { world.state = STATE_PLAY; }
    return;
  }

  world.time -= dt;
  if (world.time <= 0) {
    world.state = STATE_OVER;
    return;
  }

  if (actions & 1 && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.x = ROD.tipX + (world.random() - 0.5) * 200;
    world.hook.y = 260 + world.random() * 300;
  }

  if (world.hook.cast) {
    const hook = world.hook;
    if (actions & 2) {
      hook.y -= 300 * dt;
      if (hook.y < 160) { hook.cast = false; hook.fish = null; }
    } else {
      hook.y += 40 * dt;
    }
    if (!hook.fish) {
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const d = Math.hypot(f.x - hook.x, f.y - hook.y);
        if (d < f.size + 14) {
          f.state = FISH_STATE.BITING;
          hook.fish = f;
          break;
        }
      }
    } else if (actions & 2) {
      const f = hook.fish;
      f.state = FISH_STATE.HOOKED;
      const pull = (world.random() - 0.5) * FISH.pullSpread + FISH.pullBase;
      f.x += pull * dt;
      f.y += Math.sin(performance.now() / 120) * 30 * dt;
      if (f.x < 120 || f.x > FIELD.width - 120 || f.y < 180) {
        f.state = FISH_STATE.ESCAPING;
        hook.fish = null;
      }
    } else {
      const f = hook.fish;
      f.state = FISH_STATE.ESCAPING;
      hook.fish = null;
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 100 || f.x > FIELD.width - 100) f.vx *= -1;
      if (f.y < 180 || f.y > FIELD.height - 40) f.vy *= -1;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > FIELD.height + 60) {
        f.state = FISH_STATE.IDLE;
        f.y = 200 + world.random() * 400;
      }
    }
  }

  if (actions & 4 && world.state === STATE_PLAY) {
    world.state = STATE_SHOP;
  }
}
