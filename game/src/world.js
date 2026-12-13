import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Sunperch', value: 5, color: '#f0a832', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8f4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6a4a', size: 36 },
  { name: 'Gar', value: 22, color: '#6a7a8a', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY + 40, cast: false, depth: 0, line: 0 },
    fish: [],
    bite: null,
    pull: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * 1200,
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.depth = 0;
  world.bite = null;
  world.pull = 0;
  world.message = `Day ${world.day} — cast with Space`;
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.message = 'The season is over';
    return;
  }
  startDay(world);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { nextDay(world); return; }

  const held = input.held();
  const pressed = input.pressed();

  if (pressed.has(1) && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.depth = 0;
    world.message = 'Hook in the water';
  }

  if (world.hook.cast) {
    world.hook.depth += PLAYER.lineSpeed * dt;
    if (world.hook.depth > 600) world.hook.depth = 600;
    world.hook.y = ROD.tipY + 40 + world.hook.depth;
    world.hook.x = ROD.tipX + Math.sin(world.time * 2) * 30;

    if (held.has(2)) {
      world.hook.depth -= PLAYER.lineSpeed * 1.4 * dt;
      if (world.hook.depth <= 0) {
        world.hook.cast = false;
        world.hook.depth = 0;
        world.bite = null;
      }
    }

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (dx * dx + dy * dy < (f.size + 18) * (f.size + 18)) {
        if (world.random() < 0.04) {
          f.state = FISH_STATE.BITING;
          f.biteAt = world.time;
          world.bite = f;
          world.message = 'Bite! Reel now';
        }
      }
    }

    if (world.bite && world.bite.state === FISH_STATE.BITING) {
      if (world.time - world.bite.biteAt > FISH.biteWindow) {
        world.bite.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.message = 'It got away';
      } else if (held.has(2)) {
        world.bite.state = FISH_STATE.HOOKED;
        world.message = 'Hooked!';
      }
    }

    if (world.bite && world.bite.state === FISH_STATE.HOOKED) {
      const f = world.bite;
      const strength = FISH.pullBase + f.size * FISH.pullSpread * 0.02;
      world.pull += (strength * world.rod.pullMul - 40) * dt;
      world.pull = Math.max(0, world.pull);
      f.x += (world.random() - 0.5) * 60 * dt;
      f.y += (world.random() - 0.5) * 30 * dt;
      if (world.pull > 100) {
        f.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.pull = 0;
        world.message = 'Line snapped';
      }
      if (held.has(2) && world.hook.depth <= 0) {
        world.caught.push(f);
        world.dayCaught.push(f);
        world.dayEarned += f.kind.value;
        world.money += f.kind.value;
        f.state = FISH_STATE.IDLE;
        f.x = 120 + world.random() * 1200;
        f.y = 200 + world.random() * 520;
        world.bite = null;
        world.pull = 0;
        world.message = `Caught a ${f.kind.name} (+${f.kind.value})`;
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > 1340) f.vx = -f.vx;
    }
  }
}

export function openShop(world) {
  if (world.state !== STATE_PLAY) return;
  world.state = STATE_SHOP;
  world.message = 'Shop — buy with U';
}

export function buyRod(world) {
  const next = SHOP.rod2;
  if (world.money >= next.price && world.rod !== next) {
    world.money -= next.price;
    world.rod = next;
    world.message = `Bought the ${next.name}`;
  }
}

export function buyBait(world) {
  const next = SHOP.bait2;
  if (world.money >= next.price && world.bait !== next) {
    world.money -= next.price;
    world.bait = next;
    world.message = `Bought ${next.name}`;
  }
}

export function closeShop(world) {
  if (world.state === STATE_SHOP) world.state = STATE_PLAY;
}
