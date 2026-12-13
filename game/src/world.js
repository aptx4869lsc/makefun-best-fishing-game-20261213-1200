import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d5a2', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8dc', size: 28 },
  { name: 'Catfish', value: 14, color: '#c9a86a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    caught: 0,
    value: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 },
    fish: [],
    log: [],
    random,
  };
}

export function startDay(world) {
  world.time = DAY_SECONDS;
  world.hook.cast = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.hook.depth = 0;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
  world.state = STATE_PLAY;
}

function spawnFish(world) {
  const kind = Math.floor(world.random() * FISH_KINDS.length);
  const k = FISH_KINDS[kind];
  const size = FISH.minSize + world.random() * (k.size - FISH.minSize);
  world.fish.push({
    x: 200 + world.random() * 1040,
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 30,
    size,
    kind,
    state: FISH_STATE.IDLE,
    t: 0,
  });
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time -= dt;
  if (world.time <= 0) { endDay(world); return; }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 120 || f.x > 1320) f.vx *= -1;
    if (f.y < 180 || f.y > 720) f.vy *= -1;
    if (f.state === FISH_STATE.IDLE && world.hook.cast) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (Math.hypot(dx, dy) < f.size + 18) {
        f.state = FISH_STATE.BITING;
        f.t = FISH.biteWindow;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.t -= dt;
      if (f.t <= 0) f.state = FISH_STATE.IDLE;
    }
  }
}

function endDay(world) {
  world.state = STATE_OVER;
  world.log.push(`Day ${world.day}: caught ${world.caught}, value ${world.value}, money ${world.money}`);
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) { world.state = STATE_OVER; return; }
  world.money -= DOCK_FEE;
  startDay(world);
}
