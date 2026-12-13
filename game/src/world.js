import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#d5a76a', size: 26 },
  { name: 'Trout', value: 14, color: '#a7d5b3', size: 34 },
  { name: 'Catfish', value: 22, color: '#8a7a6a', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    debt: 0,
    caught: 0,
    dayValue: 0,
    cast: false,
    hook: { x: ROD.tipX, y: ROD.tipY },
    fish: [],
    rodLevel: 0,
    baitLevel: 0,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 100 + world.random() * 1240,
    y: FIELD_WATER_Y() + 40 + world.random() * 500,
    size: kind.size * (0.8 + world.random() * 0.5),
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 20,
  });
}

function FIELD_WATER_Y() { return 110; }

export function startDay(world) {
  world.time = 0;
  world.caught = 0;
  world.dayValue = 0;
  world.cast = false;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

export function step(world, dt, acts) {
  if (world.state === STATE_TITLE) {
    if (acts & 16) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (acts & 32) { Object.assign(world, createWorld(1)); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (acts & 4) world.state = STATE_PLAY;
    if (acts & 8) {
      const rod = SHOP['rod' + (world.rodLevel + 2)];
      const bait = SHOP['bait' + (world.baitLevel + 2)];
      if (world.money >= rod.price) { world.money -= rod.price; world.rodLevel++; }
      else if (world.money >= bait.price) { world.money -= bait.price; world.bait++; world.baitLevel++; }
    }
    return;
  }
  if (acts & 4) { world.state = STATE_SHOP; return; }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.money += world.dayValue - DOCK_FEE;
    world.debt += Math.max(0, DOCK_FEE - world.dayValue);
    world.state = STATE_OVER;
    return;
  }

  if ((acts & 1) && !world.cast) {
    world.cast = true;
    world.hook = { x: ROD.tipX, y: ROD.tipY };
  }
  if (world.cast) {
    const speed = PLAYER.lineSpeed * (1 + world.rodLevel * 0.2);
    if (acts & 2) world.hook.y -= speed * dt;
    else world.hook.y += speed * dt * 0.6;
    world.hook.x = ROD.tipX + (world.hook.y - ROD.tipY) * 0.35;
    if (world.hook.y > 760) world.cast = false;

    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && dist(f, world.hook) < f.size + 14) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.BITING) {
        f.bite -= dt;
        if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
        if (acts & 2) { f.state = FISH_STATE.HOOKED; f.hooked = 0; }
      }
    }
    for (const f of world.fish) {
      if (f.state === FISH_STATE.HOOKED) {
        f.hooked += dt;
        f.x += (world.hook.x - f.x) * 0.2;
        f.y += (world.hook.y - f.y) * 0.2;
        if (f.hooked > 0.6) {
          world.caught++;
          world.dayValue += f.value;
          world.money += f.value;
          f.state = FISH_STATE.IDLE;
          f.x = 100 + world.random() * 1240;
          f.y = 150 + world.random() * 500;
        }
      }
      if (f.state === FISH_STATE.ESCAPING) {
        f.x += f.vx * dt * 3;
        f.y += f.vy * dt * 3;
        if (f.x < 0 || f.x > 1440) { f.state = FISH_STATE.IDLE; f.vx *= -1; }
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 60 || f.x > 1380) f.vx *= -1;
      if (f.y < 150 || f.y > 740) f.vy *= -1;
    }
  }
}

function dist(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
