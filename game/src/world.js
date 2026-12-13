import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#9ad1a0', size: 20 },
  { name: 'Bass', value: 9, color: '#e0a34c', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5c', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    rod: 'rod',
    baitKey: 'bait',
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    hooked: null,
    biteTimer: 0,
    log: [],
    random,
  };
  for (let i = 0; i < 5; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 120 + world.random() * 1200,
    y: FIELD_waterY() + 40 + world.random() * 500,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    name: kind.name,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 60,
  });
}

function FIELD_waterY() { return 110; }

export function startDay(world) {
  world.time = 0;
  world.cast = false;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < 5; i++) spawnFish(world);
}

export function step(world, down, pressed) {
  if (world.state === STATE_TITLE) {
    if (pressed.has(16)) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (pressed.has(32)) { Object.assign(world, createWorld(1)); world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (pressed.has(4)) {
      if (world.coins >= SHOP.rod2.price && world.rod === 'rod') { world.coins -= SHOP.rod2.price; world.rod = 'rod2'; }
      else if (world.coins >= SHOP.bait2.price) { world.coins -= SHOP.bait2.price; world.bait += 2; }
      else { world.state = STATE_PLAY; }
    }
    return;
  }
  if (pressed.has(4)) { world.state = STATE_SHOP; return; }

  world.time += 1 / 60;
  if (world.time >= DAY_SECONDS) {
    world.coins -= DOCK_FEE;
    world.day += 1;
    if (world.day > MAX_DAY || world.coins < 0) { world.state = STATE_OVER; return; }
    startDay(world);
    return;
  }

  for (const f of world.fish) {
    f.x += f.vx / 60;
    if (f.x < 100 || f.x > 1340) f.vx = -f.vx;
  }

  if (!world.cast && pressed.has(1) && world.bait > 0) {
    world.cast = true;
    world.bait -= 1;
    world.hookX = ROD.tipX + (world.random() - 0.5) * 500;
    world.hookY = 200 + world.random() * 400;
    world.biteTimer = 0.4 + world.random() * 1.4;
  }

  if (world.cast && !world.hooked) {
    world.biteTimer -= 1 / 60;
    if (world.biteTimer <= 0) {
      const f = world.fish.find((t) => Math.hypot(t.x - world.hookX, t.y - world.hookY) < 60);
      if (f) { f.state = FISH_STATE.HOOKED; world.hooked = f; }
    }
  }

  if (world.hooked) {
    const f = world.hooked;
    if (down.has(2)) {
      f.x += (ROD.tipX - f.x) * 0.06;
      f.y += (ROD.tipY - f.y) * 0.06;
      if (Math.hypot(f.x - ROD.tipX, f.y - ROD.tipY) < 40) {
        world.coins += f.value;
        world.caught += 1;
        world.log.push(`${f.name} +${f.value}`);
        f.state = FISH_STATE.IDLE;
        world.hooked = null;
        world.cast = false;
      }
    } else {
      f.x += (world.random() - 0.5) * 40;
      f.y += (world.random() - 0.5) * 20;
      if (Math.hypot(f.x - world.hookX, f.y - world.hookY) > 260) {
        f.state = FISH_STATE.ESCAPING;
        world.hooked = null;
        world.cast = false;
      }
    }
  }
}
