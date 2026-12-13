import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8b6a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5c', size: 36 },
  { name: 'Gar', value: 22, color: '#6f7d8c', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    dayTime: 0,
    caught: [],
    dayValue: 0,
    totalValue: 0,
    rod: SHOP.rod,
    line: null,
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, depth: 0, fish: null },
    fish: [],
    message: '',
    over: false,
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    kind, size,
    x: 60 + world.random() * (1280 - 120),
    y: 150 + world.random() * 500,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    bite: 0,
    pull: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.dayTime = 0;
  world.dayValue = 0;
  world.caught = [];
  world.hook.active = false;
  world.hook.fish = null;
  world.message = `Day ${world.day} — ${DAY_SECONDS}s on the water`;
}

export function cast(world) {
  if (world.state !== STATE_PLAY || world.hook.active) return;
  if (world.bait <= 0) { world.message = 'No bait left — hit B for the shop'; return; }
  world.bait--;
  world.hook.active = true;
  world.hook.depth = 0;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY + 40;
  world.hook.fish = null;
  world.message = 'Line out — watch for a pull';
}

export function reel(world) {
  if (!world.hook.active) return;
  const h = world.hook;
  h.depth -= 260 * STEP;
  if (h.depth <= 0) {
    h.depth = 0;
    h.active = false;
    if (h.fish) {
      const f = h.fish;
      world.caught.push(f);
      world.dayValue += f.kind.value;
      world.totalValue += f.kind.value;
      world.money += f.kind.value;
      h.fish = null;
      world.message = `${f.kind.name} landed — +$${f.kind.value}`;
      spawnFish(world);
    } else {
      world.message = 'Empty hook — cast again';
    }
  }
}

export function hookFish(world, fish) {
  const h = world.hook;
  h.fish = fish;
  fish.state = FISH_STATE.HOOKED;
  world.message = `${fish.kind.name} on! Hold R and pump`;
}

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  world.dayTime += dt;
  if (world.dayTime >= DAY_SECONDS) { endDay(world); return; }
  const h = world.hook;
  if (h.active) {
    h.depth = Math.min(520, h.depth + 120 * dt);
    if (h.fish) {
      const f = h.fish;
      f.x += (h.x - f.x) * 0.1;
      f.y += (h.y - f.y) * 0.1;
      f.pull = FISH.pullBase + Math.sin(world.time * 3) * FISH.pullSpread;
      if (world.line) f.pull *= world.line.escapeMul;
      if (f.pull > 90 && Math.random() < 0.004) {
        f.state = FISH_STATE.ESCAPING;
        h.fish = null;
        world.message = `${f.kind.name} threw the hook — gone`;
        spawnFish(world);
      }
    } else {
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const dx = f.x - h.x, dy = f.y - h.y;
        if (dx * dx + dy * dy < (f.size + HOOK_R) * (f.size + HOOK_R)) {
          if (world.random() < 0.5) { hookFish(world, f); break; }
        }
      }
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (f.x < 40 || f.x > 1240) f.vx *= -1;
      f.y += Math.sin(world.time + f.x * 0.01) * 12 * dt;
      f.y = Math.max(140, Math.min(680, f.y));
    }
  }
}

const HOOK_R = 9;

export function endDay(world) {
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done — catch worth $${world.dayValue}`;
}

export function buy(world, item) {
  if (world.money < item.price) { world.message = `Need $${item.price} for ${item.name}`; return; }
  world.money -= item.price;
  if (item.pullMul) { world.rod = item; world.message = `${item.name} bought`; }
  else if (item.escapeMul) { world.line = item; world.message = `${item.name} bought`; }
  else { world.bait += item.bites; world.message = `${item.bites} worms bought`; }
}

export function restock(world) {
  world.day++;
  if (world.day > MAX_DAY) { world.over = true; world.state = STATE_OVER; return; }
  world.money -= DOCK_FEE;
  startDay(world);
}
