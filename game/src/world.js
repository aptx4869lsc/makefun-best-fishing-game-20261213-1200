import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8aa0', size: 24 },
  { name: 'Catfish', value: 14, color: '#6d6a5a', size: 34 },
  { name: 'Gar', value: 22, color: '#4f7a5a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    caught: 0,
    bait: START_BAIT,
    rod: SHOP.rod,
    hook: { x: ROD.tipX, y: ROD.tipY + 60, active: false },
    fish: [],
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind: kind.name,
    value: kind.value,
    color: kind.color,
    size,
    x: 100 + world.random() * 1080,
    y: 200 + world.random() * 400,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = 0;
  world.hook.active = false;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, actions, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { world.state = STATE_OVER; return; }
  if (actions & ACTION_CAST) world.hook.active = true;
  if (actions & ACTION_REEL && world.hook.active) {
    world.hook.y -= 420 * dt;
    if (world.hook.y < 200) world.hook.y = 200;
  }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > 1220) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && world.hook.active) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (Math.hypot(dx, dy) < f.size + 12) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = 1.1;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
    }
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.coins < item.price) return false;
  world.coins -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = item;
  if (key === 'bait' || key === 'bait2' || key === 'bait3') world.bait = key;
  return true;
}

export function dayWorth(world) {
  return world.caught * 5 - DOCK_FEE;
}
