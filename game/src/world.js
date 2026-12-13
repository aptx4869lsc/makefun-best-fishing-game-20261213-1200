import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8c686', size: 20 },
  { name: 'Largemouth', value: 9, color: '#6b8e23', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#5f7a6a', size: 40 },
  { name: 'Alligator Gar', value: 40, color: '#3d5a4a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    caughtValue: 0,
    fish: [],
    hookY: ROD.tipY,
    cast: false,
    biteTimer: 0,
    hooked: null,
    pull: 0,
    message: '',
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hooked = null;
  world.biteTimer = 0;
  world.fish = [];
  for (let i = 0; i < 8; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    kind,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 380,
    dir: world.random() < 0.5 ? -1 : 1,
    speed: 30 + world.random() * 50,
    state: FISH_STATE.IDLE,
    size: kind.size,
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state === STATE_PLAY) stepPlay(world, input, dt);
}

function stepPlay(world, input, dt) {
  world.time += dt;
  if (input.actions & ACTION_CAST && !world.cast) {
    world.cast = true;
    world.biteTimer = 0.4 + world.random() * 1.6;
  }
  if (world.cast && !world.hooked) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > 660) world.hookY = 660;
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) tryBite(world);
  }
  if (world.hooked) {
    const f = world.hooked;
    if (input.actions & ACTION_REEL) {
      world.pull -= 60 * dt;
    } else {
      world.pull += 30 * dt;
    }
    world.pull = Math.max(0, Math.min(100, world.pull));
    f.y -= (world.pull / 100) * 120 * dt;
    f.x += Math.sin(world.time * 3) * 40 * dt;
    if (f.y < ROD.tipY + 20) {
      catchFish(world, f);
    }
    if (world.pull >= 100 && world.random() < 0.02) {
      f.state = FISH_STATE.ESCAPING;
      world.hooked = null;
      world.message = `${f.kind.name} snapped your line!`;
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.dir * f.speed * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.dir *= -1;
    }
  }
}

function tryBite(world) {
  const nearby = world.fish.filter((f) => f.state === FISH_STATE.IDLE && Math.abs(f.y - world.hookY) < 40);
  if (nearby.length === 0) {
    world.biteTimer = 0.6 + world.random() * 1.2;
    return;
  }
  const f = nearby[Math.floor(world.random() * nearby.length)];
  f.state = FISH_STATE.HOOKED;
  world.hooked = f;
  world.pull = 30;
  world.message = `A ${f.kind.name} is on!`;
}

function catchFish(world, f) {
  f.state = FISH_STATE.IDLE;
  world.caught.push(f.kind);
  world.caughtValue += f.kind.value;
  world.money += f.kind.value;
  world.hooked = null;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.message = `Caught a ${f.kind.name} (+$${f.kind.value})`;
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key.startsWith('rod')) world.rod = item;
  else world.bait = key;
  return true;
}

export function dayWorth(world) {
  return world.caughtValue - DOCK_FEE;
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  startDay(world);
}
