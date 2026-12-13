import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#b8c97a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d6a', size: 26 },
  { name: 'Catfish', value: 14, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 22, color: '#6a8f9a', size: 42 },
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
    cast: false,
    reeling: false,
    hookY: ROD.tipY,
    fish: [],
    random,
    owned: { rod: 'rod', bait: 'bait', line: null },
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 380,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
  });
}

const FIELD_W = 1280;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.cast = false;
  world.reeling = false;
  world.hookY = ROD.tipY;
  world.fish.length = 0;
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time -= dt;
  if (world.time <= 0) { world.state = STATE_OVER; return; }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 80 || f.x > FIELD_W - 80) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && world.cast && Math.abs(f.x - ROD.tipX) < 30 && f.y > 180) {
      f.state = FISH_STATE.BITING;
      f.bite = FISH.biteWindow;
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.HOOKED) {
      f.y -= 60 * dt;
      if (world.reeling) f.y -= 120 * dt;
      if (f.y <= ROD.tipY + 20) {
        world.caught += 1;
        world.money += f.value;
        f.state = FISH_STATE.IDLE;
        f.y = 200 + world.random() * 380;
      }
    }
  }
  if (world.cast) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > 620) world.cast = false;
  }
}

export function buy(world) {
  const rod = SHOP[world.owned.rod];
  if (world.money >= 40 && !world.owned.rod2) { world.money -= 40; world.owned.rod = 'rod2'; }
  else if (world.money >= 120 && !world.owned.rod3) { world.money -= 120; world.owned.rod = 'rod3'; }
  else if (world.money >= 15 && world.bait <= 1) { world.money -= 15; world.bait += 1; }
}

export function dayWorth(world) {
  return world.caught * 4 + world.money - DOCK_FEE;
}

export function nextDay(world) {
  world.day += 1;
  world.caught = 0;
  startDay(world);
}
