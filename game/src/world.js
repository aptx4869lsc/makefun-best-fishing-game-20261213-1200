import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#5f8f6a', size: 28 },
  { name: 'Pike', value: 14, color: '#3f6b52', size: 36 },
  { name: 'Catfish', value: 22, color: '#6b5a4a', size: 44 },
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
    dayEarned: 0,
    rodKey: 'rod',
    baitKey: 'bait',
    hook: { x: ROD.tipX + 30, y: ROD.tipY, cast: false, fish: null },
    fish: [],
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = Math.floor(world.random() * FISH_KINDS.length);
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  world.fish.push({
    x: 120 + world.random() * 1100,
    y: FIELD_waterY() + 40 + world.random() * 560,
    kind,
    state: FISH_STATE.IDLE,
    size,
    vx: (world.random() - 0.5) * 40,
    bite: 0,
  });
}

function FIELD_waterY() {
  return 110;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = DAY_SECONDS;
  world.caught = 0;
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.fish = null;
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time -= dt;
  if (world.time <= 0) {
    world.state = STATE_OVER;
    return;
  }
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 80 || f.x > 1360) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && world.hook.cast && world.hook.fish === null) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (dx * dx + dy * dy < 40 * 40 && world.random() < 0.02) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > 780) {
        f.y = 150 + world.random() * 560;
        f.x = 120 + world.random() * 1100;
        f.state = FISH_STATE.IDLE;
      }
    }
  }
  if (input.wasPressed([['Space', 'KeyC']]) && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.x = 300 + world.random() * 840;
    world.hook.y = 200;
    if (world.bait > 0) world.bait--;
  }
  if (world.hook.cast && world.hook.fish === null) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.BITING) {
        const dx = f.x - world.hook.x;
        const dy = f.y - world.hook.y;
        if (dx * dx + dy * dy < 30 * 30) {
          f.state = FISH_STATE.HOOKED;
          world.hook.fish = f;
        }
      }
    }
  }
  if (world.hook.fish) {
    const f = world.hook.fish;
    const pull = FISH.pullBase + (f.size - FISH.minSize) / (FISH.maxSize - FISH.minSize) * FISH.pullSpread;
    const rodMul = SHOP[world.rodKey].pullMul;
    if (input.isDown([['KeyR', 'ArrowUp', 'KeyW']])) {
      f.y -= pull * rodMul * dt;
      world.hook.y = f.y;
    } else {
      f.y += pull * 0.4 * dt;
      world.hook.y = f.y;
    }
    if (f.y <= ROD.tipY + 20) {
      const kind = FISH_KINDS[f.kind];
      world.money += kind.value;
      world.caught++;
      world.dayEarned += kind.value;
      f.state = FISH_STATE.IDLE;
      f.y = 150 + world.random() * 560;
      f.x = 120 + world.random() * 1100;
      world.hook.fish = null;
      world.hook.cast = false;
    }
    if (f.y > 780) {
      f.state = FISH_STATE.IDLE;
      f.y = 150 + world.random() * 560;
      world.hook.fish = null;
      world.hook.cast = false;
    }
  }
  if (input.wasPressed([['KeyB']])) {
    world.state = STATE_SHOP;
  }
  if (input.wasPressed([['KeyU']]) && world.state === STATE_SHOP) {
    if (world.money >= 40 && world.rodKey === 'rod') {
      world.money -= 40;
      world.rodKey = 'rod2';
    } else if (world.money >= 120 && world.rodKey === 'rod2') {
      world.money -= 120;
      world.rodKey = 'rod3';
    } else if (world.money >= 5 && world.baitKey === 'bait') {
      world.money -= 5;
      world.baitKey = 'bait2';
      world.bait += 4;
    }
  }
}

export function nextDay(world) {
  world.day++;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  world.money -= DOCK_FEE;
  startDay(world);
}
