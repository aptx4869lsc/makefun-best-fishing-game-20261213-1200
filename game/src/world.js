import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 6, color: '#5aa17a', size: 22 },
  { name: 'Catfish', value: 10, color: '#8a7a5a', size: 30 },
  { name: 'Trout', value: 15, color: '#d5a05a', size: 26 },
  { name: 'Gar', value: 22, color: '#6a8a6a', size: 38 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    dayEarned: 0,
    timeLeft: DAY_SECONDS,
    cast: false,
    hook: { x: ROD.tipX + 30, y: ROD.tipY },
    fish: [],
    shopItems: [],
    rodMul: 1,
    biteBonus: 1,
    won: false,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 200 + world.random() * 1040,
    y: 180 + world.random() * 520,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 30,
  });
}

export function startDay(world) {
  world.timeLeft = DAY_SECONDS;
  world.dayEarned = 0;
  world.cast = false;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.timeLeft -= dt;
  if (world.timeLeft <= 0) {
    world.money -= DOCK_FEE;
    world.day++;
    if (world.day > MAX_DAY || world.money < 0) {
      world.state = STATE_OVER;
      world.won = world.money >= 0 && world.day > MAX_DAY;
      return;
    }
    startDay(world);
    return;
  }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 100 || f.x > 1340) f.vx *= -1;
    if (f.y < 160 || f.y > 740) f.vy *= -1;
    if (world.cast && f.state === FISH_STATE.IDLE) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (dx * dx + dy * dy < (f.size + 12) * (f.size + 12)) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
  }
}

export function handleCatch(world, f) {
  f.state = FISH_STATE.HOOKED;
  world.money += f.value * world.biteBonus;
  world.dayEarned += f.value * world.biteBonus;
  world.caught++;
  world.bait--;
  if (world.bait <= 0) world.bait = 0;
  const idx = world.fish.indexOf(f);
  if (idx >= 0) world.fish.splice(idx, 1);
  spawnFish(world);
}

export default world;
