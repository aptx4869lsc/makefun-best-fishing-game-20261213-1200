import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a247', size: 20 },
  { name: 'Bass', value: 9, color: '#4d6d5e', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8a9a5b', size: 42 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    line: null,
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, fish: null },
    fish: [],
    caught: [],
    log: [],
    total: 0,
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.hook.active = false;
  world.hook.fish = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 120),
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    bite: 0,
  });
}

function nearestFish(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < bestDist) { bestDist = d; best = f; }
  }
  return best;
}

export function cast(world) {
  if (world.state !== STATE_PLAY) return;
  if (world.hook.active) return;
  if (world.bait <= 0) return;
  world.bait -= 1;
  world.hook.active = true;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY + 40;
  world.hook.fish = null;
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE && world.random() < 0.5) f.state = FISH_STATE.BITING, f.bite = 0;
  }
}

export function reel(world) {
  if (!world.hook.active) return;
  const h = world.hook;
  if (h.fish) {
    h.y -= PLAYER.lineSpeed * (h.fish.kind === FISH_KINDS[4] ? 0.6 : 1) * STEP * 60;
    if (h.y <= ROD.tipY + 30) {
      const f = h.fish;
      world.caught.push(f);
      world.total += f.kind.value;
      world.log.push(`Day ${world.day}: caught ${f.kind.name} worth $${f.kind.value}`);
      h.active = false;
      h.fish = null;
      spawnFish(world);
    }
  } else {
    h.y -= PLAYER.lineSpeed * STEP * 60;
    if (h.y <= ROD.tipY + 30) { h.active = false; }
  }
}

export function hookFish(world) {
  const h = world.hook;
  if (!h.active || h.fish) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.BITING) continue;
    if (Math.hypot(f.x - h.x, f.y - h.y) < 30) {
      f.state = FISH_STATE.HOOKED;
      h.fish = f;
      return;
    }
  }
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      if (f.state === FISH_STATE.BITING) {
        f.bite += dt;
        if (f.bite > FISH.biteWindow) f.state = FISH_STATE.ESCAPING;
      }
    }
  }
  if (world.hook.active && !world.hook.fish) hookFish(world);
  if (world.time >= DAY_SECONDS) endDay(world);
}

export function endDay(world) {
  world.state = STATE_SHOP;
  world.money += world.total - DOCK_FEE;
  if (world.day >= MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
    world.log.push(`Final total: $${world.total}`);
  }
}

export function buy(world, item) {
  if (world.money < item.price) return false;
  world.money -= item.price;
  if (item === SHOP.rod || item === SHOP.rod2 || item === SHOP.rod3) world.rod = item;
  if (item === SHOP.bait || item === SHOP.bait2) world.bait += item.count;
  return true;
}

export function restock(world) {
  world.state = STATE_PLAY;
  world.day += 1;
  world.time = 0;
  world.total = 0;
  startDay(world);
}
