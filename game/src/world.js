import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#9b8fb5', size: 20 },
  { name: 'Bass', value: 9, color: '#5f8f5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f4f', size: 36 },
  { name: 'Gar', value: 22, color: '#6d7f8a', size: 44 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    seed,
    random: createRandom(seed),
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    baitKind: 'Worms',
    rod: 'rod',
    rodLevel: 0,
    caught: [],
    totalValue: 0,
    hook: { x: ROD.tipX, y: ROD.tipY + 40, cast: false, depth: 0, fish: null, biteTimer: 0 },
    fish: [],
    message: 'Cast with Space. Reel with R.',
    shopOpen: false,
    log: [],
  };
}

export function spawnFish(world) {
  if (world.fish.length >= FISH.maxOnLine) return;
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 6;
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 480,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
  });
}

const FIELD_W = 1440;

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }
  if (world.random() < 0.04) spawnFish(world);
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 80 || f.x > FIELD_W - 80) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && world.hook.cast) {
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (Math.hypot(dx, dy) < f.size + 18) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y -= 60 * dt;
      if (f.y < 160) f.state = FISH_STATE.IDLE;
    }
  }
  if (world.hook.fish && world.hook.fish.state === FISH_STATE.HOOKED) {
    const f = world.hook.fish;
    f.pull += dt * 30;
    const pull = Math.min(FISH.pullBase + f.pull, FISH.pullBase + FISH.pullSpread);
    world.hook.y += pull * dt * (1 / world.rodData().pullMul);
    if (input.held().has('KeyR') || input.held().has('ArrowUp') || input.held().has('KeyW')) {
      world.hook.y -= 90 * dt;
    }
    if (world.hook.y <= ROD.tipY + 30) {
      catchFish(world, f);
    }
  }
}

export function rodData(world) {
  return SHOP[world.rod];
}

export function castHook(world) {
  if (world.hook.cast || world.bait <= 0) return;
  world.hook.cast = true;
  world.hook.x = ROD.tipX + (world.random() - 0.5) * 200;
  world.hook.y = 260 + world.random() * 380;
  world.bait -= 1;
}

export function catchFish(world, f) {
  world.caught.push(f.kind.name);
  world.totalValue += f.kind.value;
  world.log.push({ day: world.day, fish: f.kind.name, value: f.kind.value });
  world.hook.fish = null;
  world.hook.cast = false;
  world.hook.y = ROD.tipY + 40;
  world.message = `Caught a ${f.kind.name}! +${f.kind.value}`;
  if (world.totalValue >= LEVEL_UP) world.day += 1;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.hook.cast = false;
  world.hook.fish = null;
  world.fish = [];
  world.message = `Day ${world.day}: cast with Space`;
}

export function endDay(world) {
  world.money += world.totalValue - DOCK_FEE;
  if (world.day >= MAX_DAY) {
    world.state = STATE_OVER;
    world.message = `Trip over. You earned ${world.totalValue} and paid ${DOCK_FEE * MAX_DAY} in dock fees.`;
  } else {
    world.day += 1;
    world.totalValue = 0;
    world.state = STATE_SHOP;
    world.message = `Day ${world.day - 1} done. Visit the shop (B).`;
  }
}

export function openShop(world) {
  world.shopOpen = true;
  world.state = STATE_SHOP;
}

export function closeShop(world) {
  world.shopOpen = false;
  world.state = STATE_PLAY;
}

export function buyRod(world, rod) {
  const item = SHOP[rod];
  if (world.money >= item.price) {
    world.money -= item.price;
    world.rod = rod;
    world.message = `Bought ${item.name}.`;
  }
}

export function buyBait(world, bait, amount) {
  const item = SHOP[bait];
  const cost = item.price * amount;
  if (world.money >= cost) {
    world.money -= cost;
    world.bait += amount;
    world.baitKind = item.name;
    world.message = `Bought ${amount} ${item.name.toLowerCase()}.`;
  }
}
