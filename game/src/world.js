import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#4f7d5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 34 },
  { name: 'Gar', value: 22, color: '#5d6b5a', size: 42 },
];

export function createWorld() {
  return {
    state: STATE_TITLE,
    day: 1, time: DAY_SECONDS, coins: START_MONEY, bait: START_BAIT,
    caught: 0, debt: 0, rod: SHOP.rod.name, baitName: SHOP.bait.name,
    pullMul: 1, biteMul: 1, cast: false, hook: null, fish: [], message: '',
    random: createRandom(1),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.cast = false;
  world.hook = null;
  world.fish = [];
  world.message = '';
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  world.fish.push({
    x: 120 + world.random() * (FIELD.width - 240),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 120),
    size: kind.size, color: kind.color, value: kind.value, kind: kind.name,
    state: FISH_STATE.IDLE, vx: (world.random() - 0.5) * 40, vy: 0,
  });
}

export function step(world, action, dt) {
  if (world.state === STATE_TITLE) {
    if (action & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (action & ACTION_RESTART) { Object.assign(world, createWorld()); startDay(world); }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (action & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }
  if (action & ACTION_SHOP) { world.state = STATE_SHOP; return; }

  world.time -= dt;
  if (world.time <= 0) { endDay(world); return; }

  if (action & ACTION_CAST && !world.cast) {
    world.cast = true;
    world.hook = { x: ROD.tipX, y: ROD.tipY, depth: 0 };
    world.message = 'cast';
  }

  if (world.cast && world.hook) {
    const h = world.hook;
    if (action & ACTION_REEL) {
      h.y -= PLAYER.lineSpeed * dt;
      if (h.y <= ROD.tipY + 20) {
        world.cast = false;
        world.hook = null;
        world.caught += 1;
        world.coins += 5;
        world.message = 'caught';
      }
    } else {
      h.y += 60 * dt;
      if (h.y > FIELD.height - 20) { h.y = FIELD.height - 20; }
    }
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - h.x, dy = f.y - h.y;
      if (dx * dx + dy * dy < (f.size + 12) * (f.size + 12)) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > FIELD.width - 100) f.vx *= -1;
    } else if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
  }
}

function endDay(world) {
  world.state = STATE_OVER;
  world.debt += DOCK_FEE;
  world.message = 'day over';
}
