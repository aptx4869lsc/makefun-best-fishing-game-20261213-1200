import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a9c0c9', size: 20 },
  { name: 'Largemouth', value: 9, color: '#4a7c59', size: 30 },
  { name: 'Catfish', value: 14, color: '#5d6d7e', size: 38 },
  { name: 'Gar', value: 22, color: '#8a6d3b', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 0,
    money: START_MONEY,
    bait: START_BAIT,
    time: 0,
    caught: 0,
    best: 0,
    dayEarned: 0,
    rod: SHOP.rod,
    line: SHOP.line,
    hook: { x: ROD.tipX + 26, y: ROD.tipY + 40, active: false, fish: null },
    fish: [],
    shopItems: [],
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * FISH.maxSize * 0.4;
  world.fish.push({
    x: 60 + world.random() * (FIELD.width - 120),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 80),
    vx: (world.random() - 0.5) * 60,
    size,
    kind,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.day += 1;
  world.time = 0;
  world.caught = 0;
  world.dayEarned = 0;
  world.hook.active = false;
  world.hook.fish = null;
  world.fish = [];
  for (let i = 0; i < 14; i++) spawnFish(world);
}

export function cast(world) {
  if (world.state !== STATE_PLAY || world.hook.active || world.bait <= 0) return;
  world.bait -= 1;
  world.hook.active = true;
  world.hook.x = ROD.tipX + 26;
  world.hook.y = ROD.tipY + 40;
  world.hook.fish = null;
}

export function reel(world, dt) {
  if (!world.hook.active) return;
  const f = world.hook.fish;
  if (!f) {
    world.hook.y -= PLAYER.lineSpeed * dt;
    if (world.hook.y <= ROD.tipY + 30) {
      world.hook.active = false;
    }
    return;
  }
  const pull = f.kind.value * FISH.pullBase * (1 + (f.size - FISH.minSize) / FISH.maxSize);
  const strength = world.line.strength * world.rod.pullMul;
  world.hook.y -= PLAYER.lineSpeed * dt * strength / pull;
  if (world.hook.y <= ROD.tipY + 30) {
    world.money += f.kind.value;
    world.dayEarned += f.kind.value;
    world.caught += 1;
    if (f.kind.value > world.best) world.best = f.kind.value;
    world.hook.fish = null;
    world.hook.active = false;
    spawnFish(world);
  }
}

export function hookFish(world, f) {
  world.hook.fish = f;
  f.state = FISH_STATE.HOOKED;
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    return;
  }
  if (!world.hook.active) {
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      f.x += f.vx * dt;
      if (f.x < 40 || f.x > FIELD.width - 40) f.vx *= -1;
      if (world.random() < 0.004) {
        f.state = FISH_STATE.BITING;
        f.biteAt = world.time;
      }
    }
    return;
  }
  const h = world.hook;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.BITING) continue;
    if (Math.hypot(f.x - h.x, f.y - h.y) < f.size + 14) {
      hookFish(world, f);
      return;
    }
    if (world.time - f.biteAt > FISH.biteWindow) f.state = FISH_STATE.IDLE;
  }
}

export function buy(world) {
  const items = [
    { name: SHOP.rod2.name, price: SHOP.rod2.price, key: 'rod2' },
    { name: SHOP.rod3.name, price: SHOP.rod3.price, key: 'rod3' },
    { name: SHOP.bait2.name, price: SHOP.bait2.price, key: 'bait2' },
    { name: SHOP.line2.name, price: SHOP.line2.price, key: 'line2' },
  ];
  world.shopItems = items;
  const idx = Math.floor(world.random() * items.length);
  const item = items[idx];
  if (world.money >= item.price) {
    world.money -= item.price;
    if (item.key === 'bait2') world.bait += SHOP.bait2.count;
    if (item.key === 'rod2') world.rod = SHOP.rod2;
    if (item.key === 'rod3') world.rod = SHOP.rod3;
    if (item.key === 'line2') world.line = SHOP.line2;
  }
}

export function restock(world) {
  world.bait += 10;
}

export function endDay(world) {
  world.state = STATE_OVER;
}
