import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#a3c585', size: 20 },
  { name: 'Bass', value: 9, color: '#5d6d7e', size: 28 },
  { name: 'Pike', value: 16, color: '#4a7a59', size: 38 },
  { name: 'Catfish', value: 24, color: '#8e7cc3', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    rodLevel: 0,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    totalEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0, fish: null },
    fish: [],
    bites: 0,
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    pullTarget: 0,
    random,
    log: [],
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.fish = null;
  world.biteFish = null;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + Math.floor(world.random() * 6);
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 480,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 2 + world.random() * 8,
    timer: 0,
  });
}

const FIELD_W = 1440;

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  const h = world.hook;

  if (input.isPressed('Space') || input.isPressed('KeyC')) {
    if (!h.cast) { h.cast = true; h.depth = 0; }
  }

  if (h.cast) {
    h.depth += 260 * dt;
    if (h.depth > 560) h.depth = 560;
    h.x = ROD.tipX;
    h.y = ROD.tipY + h.depth;

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - h.x, dy = f.y - h.y;
      if (dx * dx + dy * dy < (f.size * 0.6) * (f.size * 0.6)) {
        f.state = FISH_STATE.BITING;
        f.timer = FISH.biteWindow;
        world.biteFish = f;
        world.biteTimer = FISH.biteWindow;
        break;
      }
    }
  }

  if (world.biteFish) {
    world.biteTimer -= dt;
    const f = world.biteFish;
    f.x += (h.x - f.x) * 4 * dt;
    f.y += (h.y - f.y) * 4 * dt;
    if (world.biteTimer <= 0) {
      f.state = FISH_STATE.ESCAPING;
      f.vx = (world.random() - 0.5) * FISH.escapeSpeed;
      f.vy = (world.random() - 0.5) * FISH.escapeSpeed;
      world.biteFish = null;
      world.bites++;
    }
  }

  if ((input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW')) && world.biteFish) {
    const f = world.biteFish;
    f.state = FISH_STATE.HOOKED;
    h.fish = f;
    world.biteFish = null;
  }

  if (h.fish) {
    const f = h.fish;
    world.pullTarget = FISH.pullBase + f.size * FISH.pullSpread * 0.02;
    world.pull += (world.pullTarget - world.pull) * 2 * dt;
    f.x += (h.x - f.x) * 3 * dt;
    f.y += (h.y - f.y) * 3 * dt;
    if (input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW')) {
      h.depth -= world.rod.pullMul * 40 * dt * (1 + world.pull * 0.01);
      if (h.depth <= 0) {
        landFish(world, f);
        h.fish = null;
      }
    } else {
      h.depth += 30 * dt;
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.timer -= dt;
      if (f.timer <= 0) f.state = FISH_STATE.IDLE;
    }
  }

  if (world.time >= DAY_SECONDS) endDay(world);
}

function landFish(world, f) {
  world.caught.push(f.kind.name);
  world.dayCaught.push(f.kind.name);
  world.dayEarned += f.kind.value;
  world.totalEarned += f.kind.value;
  world.money += f.kind.value;
  f.state = FISH_STATE.IDLE;
  f.x = 80 + world.random() * (FIELD_W - 160);
  f.y = 200 + world.random() * 480;
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.money -= DOCK_FEE;
  world.log.push({
    day: world.day,
    caught: world.dayCaught.slice(),
    earned: world.dayEarned,
    fee: DOCK_FEE,
  });
}

export function nextDay(world, input) {
  if (input.isPressed('KeyU') || input.isPressed('Enter')) {
    world.day++;
    if (world.day > MAX_DAY) {
      world.state = STATE_OVER;
      return;
    }
    startDay(world);
  }
}
