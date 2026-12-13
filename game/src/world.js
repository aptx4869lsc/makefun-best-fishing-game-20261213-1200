import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Sunperch', value: 5, color: '#f0c674', size: 20 },
  { name: 'Bass', value: 9, color: '#6fa8dc', size: 28 },
  { name: 'Catfish', value: 14, color: '#8d6e63', size: 34 },
  { name: 'Gar', value: 22, color: '#5d8aa8', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP.bait,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    hook: { x: PLAYER.x, y: ROD.tipY, cast: false, depth: 0, line: 0 },
    fish: [],
    bite: null,
    reelPct: 0,
    message: '',
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  const dir = world.random() < 0.5 ? 1 : -1;
  world.fish.push({
    kind, size,
    x: dir > 0 ? -40 : FIELD.width + 40,
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 80),
    vx: dir * (30 + world.random() * 50),
    state: FISH_STATE.IDLE,
    biteT: 0,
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
  world.reelPct = 0;
  world.message = `Day ${world.day}: cast and reel before the bell.`;
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.message = 'The season is over.';
    return;
  }
  startDay(world);
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { nextDay(world); return; }

  const hook = world.hook;
  if (input.isPressed('Space') || input.isPressed('KeyC')) {
    if (!hook.cast) { hook.cast = true; hook.depth = 0; }
  }
  if (hook.cast) {
    if (input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW')) {
      hook.depth = Math.max(0, hook.depth - PLAYER.lineSpeed * dt);
      if (hook.depth <= 0) {
        const f = world.bite;
        if (f) {
          world.caught.push(f.kind);
          world.dayCaught.push(f.kind);
          world.dayEarned += f.kind.value;
          world.money += f.kind.value;
          world.bite = null;
          world.message = `Caught a ${f.kind.name}! +$${f.kind.value}`;
        }
        hook.cast = false;
      }
    } else {
      hook.depth = Math.min(FIELD.height - FIELD.waterY - 20, hook.depth + PLAYER.lineSpeed * dt);
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < -60 || f.x > FIELD.width + 60) { f.vx = -f.vx; f.x = Math.max(-60, Math.min(FIELD.width + 60, f.x)); }
      const hookX = PLAYER.x;
      const hookY = FIELD.waterY + hook.depth;
      const dx = f.x - hookX, dy = f.y - hookY;
      if (hook.cast && dx * dx + dy * dy < (f.size + HOOK.radius) * (f.size + HOOK.radius) && !world.bite) {
        if (world.random() < 0.5 * world.bait.biteMul) {
          f.state = FISH_STATE.BITING;
          f.biteT = FISH.biteWindow;
          world.bite = f;
          world.message = 'A fish is biting! Reel in!';
        }
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteT -= dt;
      if (f.biteT <= 0) {
        f.state = FISH_STATE.ESCAPING;
        if (world.bite === f) world.bite = null;
        world.message = 'It got away.';
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * 2 * dt;
      if (Math.abs(f.x) > FIELD.width + 80) { f.state = FISH_STATE.IDLE; f.x = f.vx > 0 ? -40 : FIELD.width + 40; }
    }
  }

  if (world.bite && (input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW'))) {
    world.reelPct += dt * 0.9 * world.rod.pullMul;
    if (world.reelPct >= 1) {
      const f = world.bite;
      world.caught.push(f.kind);
      world.dayCaught.push(f.kind);
      world.dayEarned += f.kind.value;
      world.money += f.kind.value;
      world.bite = null;
      world.reelPct = 0;
      world.message = `Caught a ${f.kind.name}! +$${f.kind.value}`;
    }
  } else if (!world.bite) {
    world.reelPct = Math.max(0, world.reelPct - dt * 0.4);
  }
}
