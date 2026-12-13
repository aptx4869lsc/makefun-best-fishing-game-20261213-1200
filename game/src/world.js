import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#c9a227', size: 20 },
  { name: 'Bass', value: 9, color: '#4f7a5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    cast: false,
    hookY: ROD.tipY,
    lineTension: 0,
    fish: [],
    hooked: null,
    biteTimer: 0,
    biteWindow: 0,
    random,
    message: 'Cast with Space. Reel with R.',
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  world.hooked = null;
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * (FIELD.width - 240),
    y: 220 + world.random() * 380,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 2 + world.random() * 6,
    timer: 0,
  });
}

function fieldWidth() { return 1440; }

import { FIELD } from './config.js';

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.consume(16)) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.consume(32)) { world.state = STATE_TITLE; }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.consume(4)) world.state = STATE_PLAY;
    if (input.consume(8)) tryUpgrade(world);
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }

  if (input.consume(1) && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookY = ROD.tipY;
    world.biteTimer = 0.6 + world.random() * 1.4;
  }

  if (world.cast && !world.hooked) {
    if (input.consume(2)) {
      world.hookY -= PLAYER.lineSpeed * dt;
      if (world.hookY < FIELD.height - 40) world.hookY = FIELD.height - 40;
    } else {
      world.hookY += PLAYER.lineSpeed * 0.35 * dt;
      if (world.hookY > FIELD.height - 40) world.hookY = FIELD.height - 40;
    }
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) tryBite(world);
  }

  if (world.hooked) {
    const f = world.hooked;
    f.timer -= dt;
    const pull = FISH.pullBase + f.size * FISH.pullSpread * 0.4;
    if (input.consume(2)) {
      world.lineTension += (pull * (1 / world.rod.pullMul)) * dt;
      f.y -= 60 * dt;
    } else {
      world.lineTension -= 40 * dt;
    }
    world.lineTension = Math.max(0, Math.min(100, world.lineTension));
    if (f.y < ROD.tipY + 30 || world.lineTension >= 100) {
      if (f.y < ROD.tipY + 30) catchFish(world, f);
      else world.hooked = null;
    }
    if (f.timer <= 0 && world.lineTension < 20) {
      f.state = FISH_STATE.ESCAPING;
      world.hooked = null;
      world.message = 'It got away.';
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > fieldWidth() - 100) f.vx *= -1;
    }
  }
}

function tryBite(world) {
  const candidates = world.fish.filter((f) => f.state === FISH_STATE.IDLE && Math.abs(f.y - world.hookY) < 40);
  if (candidates.length === 0) {
    world.biteTimer = 1.5 + world.random() * 2;
    return;
  }
  const f = candidates[Math.floor(world.random() * candidates.length)];
  f.state = FISH_STATE.BITING;
  world.hooked = f;
  f.timer = FISH.biteWindow;
  world.biteWindow = FISH.biteWindow;
  world.message = 'Bite! Reel with R!';
}

function catchFish(world, f) {
  f.state = FISH_STATE.IDLE;
  world.caught.push(f.kind.name);
  world.dayCaught.push(f.kind.name);
  world.dayEarned += f.kind.value;
  world.money += f.kind.value;
  world.hooked = null;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.message = 'Caught a ' + f.kind.name + ' (+' + f.kind.value + ')';
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.money -= DOCK_FEE;
  world.message = 'Day ' + world.day + ' done. Dock fee ' + DOCK_FEE + '.';
}

function tryUpgrade(world) {
  const next = world.rod === SHOP.rod ? SHOP.rod2 : world.rod === SHOP.rod2 ? SHOP.rod3 : null;
  if (!next) { world.message = 'Rod is maxed.'; return; }
  if (world.money < next.price) { world.message = 'Need ' + next.price + ' coins.'; return; }
  world.money -= next.price;
  world.rod = next;
  world.message = 'Bought ' + next.name + '.';
}
