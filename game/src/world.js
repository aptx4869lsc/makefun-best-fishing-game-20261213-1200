import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa8', size: 28 },
  { name: 'Pike', value: 14, color: '#6b8f71', size: 36 },
  { name: 'Catfish', value: 22, color: '#8d7a5b', size: 44 },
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
    rodKey: 'rod',
    caught: [],
    totalValue: 0,
    hook: { active: false, x: ROD.tipX, y: ROD.tipY + 40, depth: 0, fish: null },
    fish: [],
    log: [],
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 140),
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pullX: 0,
    pullY: 0,
  });
}

import { FIELD } from './config.js';

export function step(world, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      f.y += Math.sin(world.time * 2 + f.x) * 8 * dt;
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      f.x += f.pullX * dt;
      f.y += f.pullY * dt;
      if (f.biteTimer <= 0) { f.state = FISH_STATE.ESCAPING; f.vx = (world.random() - 0.5) * FISH.escapeSpeed; }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x = world.hook.x;
      f.y = world.hook.y;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += 40 * dt;
      if (f.y > FIELD.height + 40) {
        f.state = FISH_STATE.IDLE;
        f.y = FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 140);
        f.x = 80 + world.random() * (FIELD.width - 160);
      }
    }
  }
}

export function cast(world) {
  if (world.state !== STATE_PLAY || world.hook.active || world.bait <= 0) return false;
  world.bait -= 1;
  world.hook.active = true;
  world.hook.depth = 0;
  world.hook.fish = null;
  return true;
}

export function reel(world) {
  if (!world.hook.active) return;
  world.hook.depth -= PLAYER.lineSpeed * STEP;
  if (world.hook.depth <= 0) {
    world.hook.depth = 0;
    world.hook.active = false;
  }
}

export function hookFish(world, f) {
  if (f.state !== FISH_STATE.BITING) return false;
  f.state = FISH_STATE.HOOKED;
  world.hook.fish = f;
  world.caught.push(f.kind.name);
  world.totalValue += f.kind.value;
  world.money += f.kind.value;
  world.hook.active = false;
  world.log.unshift(`Day ${world.day}: caught ${f.kind.name} (+${f.kind.value})`);
  return true;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.hook.active = false;
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'bait' || key === 'bait2') world.bait += item.count;
  else { world.rod = item; world.rodKey = key; }
  return true;
}

export function restock(world) {
  world.state = STATE_SHOP;
}

export function endDay(world) {
  world.state = STATE_OVER;
}
