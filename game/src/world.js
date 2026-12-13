import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a7a3a', size: 28 },
  { name: 'Catfish', value: 12, color: '#6b5a4a', size: 34 },
  { name: 'Trout', value: 18, color: '#d97a5a', size: 24 },
  { name: 'Gar', value: 25, color: '#8a9a6a', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    cast: false,
    hookX: ROD.tipX,
    hookY: ROD.tipY,
    fish: [],
    hooked: null,
    caught: 0,
    earned: 0,
    rodLevel: 0,
    shopItems: [],
    random,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hooked = null;
  world.fish = [];
  world.caught = 0;
  world.earned = 0;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    name: kind.name,
    value: kind.value,
    color: kind.color,
    size,
    x: 100 + world.random() * (FIELD.width - 200),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    state: FISH_STATE.IDLE,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
  });
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }
  if (world.fish.length < 6 && world.random() < 0.02) spawnFish(world);
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 50 || f.x > FIELD.width - 50) f.vx *= -1;
      if (f.y < FIELD.waterY + 40 || f.y > FIELD.height - 40) f.vy *= -1;
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTime = (f.biteTime ?? 0) - dt;
      if (f.biteTime <= 0) f.state = FISH_STATE.ESCAPING;
    } else if (f.state === FISH_STATE.HOOKED) {
      const pull = FISH.pullBase + f.size * FISH.pullSpread * 0.01;
      const dx = f.x - world.hookX;
      const dy = f.y - world.hookY;
      const dist = Math.hypot(dx, dy) || 1;
      f.x += (dx / dist) * pull * dt * (input.held(2) ? 1.5 : 0.5);
      f.y += (dy / dist) * pull * dt * (input.held(2) ? 1.5 : 0.5);
      world.hookX = f.x;
      world.hookY = f.y;
      if (dist < 20) {
        world.money += f.value;
        world.earned += f.value;
        world.caught++;
        f.state = FISH_STATE.IDLE;
        f.x = 100 + world.random() * (FIELD.width - 200);
        f.y = FIELD.height - 60;
        world.hooked = null;
        world.cast = false;
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * 3 * dt;
      f.y += f.vy * 3 * dt;
      if (Math.abs(f.vx) > 200) f.state = FISH_STATE.IDLE;
    }
  }
  if (input.hit(1) && !world.cast && world.bait > 0) {
    world.cast = true;
    world.bait--;
    world.hookX = ROD.tipX + (world.random() - 0.5) * 200;
    world.hookY = FIELD.waterY + 100 + world.random() * 300;
  }
  if (world.cast && !world.hooked) {
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const d = Math.hypot(f.x - world.hookX, f.y - world.hookY);
      if (d < f.size + 12) {
        f.state = FISH_STATE.BITING;
        f.biteTime = FISH.biteWindow;
        world.hooked = f;
        break;
      }
    }
  }
  if (world.hooked && world.hooked.state === FISH_STATE.BITING && input.hit(2)) {
    world.hooked.state = FISH_STATE.HOOKED;
  }
}

export function buy(world, item) {
  if (world.money >= item.price) {
    world.money -= item.price;
    if (item.key === '1') world.rodLevel = 1;
    if (item.key === '2') world.bait += 5;
    if (item.key === '3') world.fishMul = 1.25;
  }
}

export function dayWorth(world) {
  return world.earned;
}
