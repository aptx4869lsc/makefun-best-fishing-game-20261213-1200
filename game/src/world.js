import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#a8c97f', size: 20 },
  { name: 'Bass', value: 9, color: '#5d6d7e', size: 26 },
  { name: 'Catfish', value: 14, color: '#8e7d5a', size: 32 },
  { name: 'Gar', value: 22, color: '#6b8e83', size: 38 },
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
    dayLog: [],
    dayEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 },
    fish: [],
    bite: null,
    reelPulse: 0,
    message: '',
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayEarned = 0;
  world.dayLog = [];
  world.hook.cast = false;
  world.hook.depth = 0;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.fish = [];
  world.bite = null;
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const r = world.random();
  const kind = FISH_KINDS[Math.min(FISH_KINDS.length - 1, Math.floor(r * FISH_KINDS.length * (1 + (world.day - 1) * 0.1)))];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * (FIELD_W - 240),
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteT: 0,
    pull: 0,
  });
}

const FIELD_W = 1440;

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }

  const pressed = input.pressed();
  const down = input.down();

  if (pressed.has('Space') || pressed.has('KeyC')) {
    if (!world.hook.cast && !world.bite) {
      world.hook.cast = true;
      world.hook.depth = 0;
    }
  }

  if (world.hook.cast) {
    world.hook.depth += PLAYER.lineSpeed * dt;
    if (world.hook.depth > 600) world.hook.depth = 600;
    world.hook.y = ROD.tipY + world.hook.depth;

    if (down.has('KeyR') || down.has('ArrowUp') || down.has('KeyW')) {
      world.reelPulse = 1;
      world.hook.depth -= 300 * dt * world.rod.pullMul;
      if (world.hook.depth <= 0) {
        world.hook.cast = false;
        world.hook.depth = 0;
        world.hook.y = ROD.tipY;
        if (world.bite && world.bite.state === FISH_STATE.HOOKED) {
          catchFish(world);
        }
      }
    }

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - world.hook.x;
      const dy = f.y - world.hook.y;
      if (Math.hypot(dx, dy) < f.size + HOOK_R) {
        f.state = FISH_STATE.BITING;
        f.biteT = FISH.biteWindow;
        world.bite = f;
      }
    }
  }

  if (world.bite) {
    const f = world.bite;
    if (f.state === FISH_STATE.BITING) {
      f.biteT -= dt;
      f.pull = FISH.pullBase + world.random() * FISH.pullSpread;
      if (world.reelPulse > 0) {
        f.state = FISH_STATE.HOOKED;
      }
      if (f.biteT <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.message = 'It got away.';
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      world.hook.depth += f.pull * dt * 0.02;
      if (world.hook.depth > 600) {
        f.state = FISH_STATE.ESCAPING;
        world.bite = null;
        world.message = 'The line snapped.';
      }
    }
  }

  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 100 || f.x > FIELD_W - 100) f.vx *= -1;
    if (f.state === FISH_STATE.ESCAPING) {
      f.y -= FISH.escapeSpeed * dt;
      if (f.y < ROD.tipY + 40) {
        f.state = FISH_STATE.IDLE;
        f.y = 200 + world.random() * 520;
      }
    }
  }

  world.reelPulse = Math.max(0, world.reelPulse - dt * 3);
}

const HOOK_R = 10;

function catchFish(world) {
  const f = world.bite;
  world.caught.push({ name: f.kind.name, value: f.kind.value, size: Math.round(f.size) });
  world.dayEarned += f.kind.value;
  world.dayLog.push(`${f.kind.name} (${Math.round(f.size)}cm) +${f.kind.value}g`);
  world.money += f.kind.value;
  world.bite = null;
  world.message = `${f.kind.name} on! +${f.kind.value}g`;
  const idx = world.fish.indexOf(f);
  if (idx >= 0) world.fish.splice(idx, 1);
  spawnFish(world);
}

export function endDay(world) {
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done. Dock fee ${DOCK_FEE}g.`;
  world.money -= DOCK_FEE;
}

export function nextDay(world) {
  if (world.day >= MAX_DAY) { world.state = STATE_OVER; return; }
  world.day += 1;
  startDay(world);
}
