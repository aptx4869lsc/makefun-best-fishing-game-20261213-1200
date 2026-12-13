import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8a4a', size: 24 },
  { name: 'Catfish', value: 15, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 30, color: '#6a8f5a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    rod: 1,
    baitLevel: 1,
    earnings: 0,
    caught: 0,
    won: false,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false },
    fish: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.time = 0;
  world.hook.cast = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  world.state = STATE_PLAY;
}

function spawnFish(world) {
  const idx = Math.floor(world.random() * FISH_KINDS.length);
  const kind = FISH_KINDS[idx];
  world.fish.push({
    x: 100 + world.random() * (FIELD_W - 200),
    y: FIELD.waterY + 40 + world.random() * (FIELD_H - FIELD.waterY - 80),
    kindIdx: idx,
    state: FISH_STATE.IDLE,
    size: kind.size,
    vx: (world.random() - 0.5) * 40,
  });
}

const FIELD_W = 1440;
const FIELD_H = 800;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.actions & ACTION_RESTART) Object.assign(world, createWorld(1));
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.actions & ACTION_SHOP) world.state = STATE_PLAY;
    if (input.actions & ACTION_UPGRADE) tryUpgrade(world);
    return;
  }
  if (input.actions & ACTION_SHOP) { world.state = STATE_SHOP; return; }

  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }

  if (input.actions & ACTION_CAST && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.x = ROD.tipX;
    world.hook.y = FIELD.waterY + 60;
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
      if (world.hook.cast && dist(f, world.hook) < f.size + 12) f.state = FISH_STATE.BITING;
    } else if (f.state === FISH_STATE.BITING) {
      if (input.actions & ACTION_REEL) {
        f.state = FISH_STATE.HOOKED;
      } else {
        f.biteTimer = (f.biteTimer ?? FISH.biteWindow) - dt;
        if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x += (ROD.tipX - f.x) * dt * 2;
      f.y += (ROD.tipY - f.y) * dt * 2;
      if (Math.abs(f.x - ROD.tipX) < 14 && Math.abs(f.y - ROD.tipY) < 14) {
        catchFish(world, f);
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > FIELD_H) f.state = FISH_STATE.IDLE;
    }
  }
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function catchFish(world, f) {
  const kind = FISH_KINDS[f.kindIdx];
  world.money += kind.value;
  world.earnings += kind.value;
  world.caught++;
  const idx = world.fish.indexOf(f);
  world.fish.splice(idx, 1);
  spawnFish(world);
  world.hook.cast = false;
}

function tryUpgrade(world) {
  if (world.rod < 3 && world.money >= SHOP['rod' + (world.rod + 1)].price) {
    world.money -= SHOP['rod' + (world.rod + 1)].price;
    world.rod++;
  }
  if (world.baitLevel < 3 && world.money >= SHOP['bait' + (world.baitLevel + 1)].price) {
    world.money -= SHOP['bait' + (world.baitLevel + 1)].price;
    world.baitLevel++;
  }
}

function endDay(world) {
  world.money -= DOCK_FEE;
  if (world.day >= MAX_DAY) {
    world.won = world.money > 0;
    world.state = STATE_OVER;
    return;
  }
  world.day++;
  startDay(world);
}

export function nextDay(world) {
  startDay(world);
}
