import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9b36c', size: 20 },
  { name: 'Bass', value: 9, color: '#5f8f6a', size: 28 },
  { name: 'Pike', value: 16, color: '#3d6b5a', size: 38 },
];

function baitEntry(level) {
  return SHOP['bait' + (level + 1)] ?? SHOP.bait;
}

function rodEntry(level) {
  return SHOP['rod' + (level + 1)] ?? SHOP.rod;
}

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    random,
    day: 1,
    time: DAY_SECONDS,
    timeLeft: DAY_SECONDS,
    money: START_MONEY,
    caught: 0,
    rodLevel: 0,
    baitLevel: 0,
    hook: { x: ROD.tipX + 34, y: ROD.tipY, cast: false, sinking: true, depth: 0 },
    fish: [],
    biteTimer: 0,
    hooked: null,
    shopCursor: 0,
    shopItems: ['rod2', 'rod3', 'bait2', 'bait3'],
    won: false,
    message: '',
  };
  return world;
}

export function startDay(world) {
  world.time = DAY_SECONDS;
  world.timeLeft = DAY_SECONDS;
  world.hook.cast = false;
  world.hook.sinking = true;
  world.hook.depth = 0;
  world.hook.x = ROD.tipX + 34;
  world.hook.y = ROD.tipY;
  world.fish = [];
  world.hooked = null;
  world.biteTimer = 2 + world.random() * 3;
  world.money -= DOCK_FEE;
}

export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.won = world.money >= 100;
    return;
  }
  startDay(world);
}

function spawnFish(world) {
  const kind = Math.min(FISH_KINDS.length - 1, Math.floor(world.random() * FISH_KINDS.length * (0.6 + world.day * 0.08)));
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  const fromLeft = world.random() < 0.5;
  world.fish.push({
    x: fromLeft ? -40 : FIELD_W + 40,
    y: FIELD.waterY + 40 + world.random() * (FIELD.height - FIELD.waterY - 100),
    size,
    kind,
    state: FISH_STATE.IDLE,
    stateTime: 0,
    vx: (fromLeft ? 1 : -1) * (30 + world.random() * 50),
    vy: 0,
    pull: 0,
  });
}

const FIELD_W = 1440;

export function step(world, input, dt) {
  const held = input.held();
  const pressed = input.pressed();

  if (world.state === STATE_TITLE) {
    if (pressed.has(16)) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (pressed.has(32)) {
      const fresh = createWorld(world.random() * 1e6 | 0);
      Object.assign(world, fresh);
      world.state = STATE_TITLE;
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (pressed.has(8)) {
      const key = world.shopItems[world.shopCursor];
      const entry = SHOP[key];
      const level = key.startsWith('rod') ? world.rodLevel : world.baitLevel;
      if (level === 0 && world.money >= entry.price) {
        world.money -= entry.price;
        if (key.startsWith('rod')) world.rodLevel += 1;
        else world.baitLevel += 1;
      }
    }
    if (pressed.has(4)) world.state = STATE_PLAY;
    return;
  }

  world.timeLeft -= dt;
  if (world.timeLeft <= 0) { nextDay(world); return; }

  if (pressed.has(1) && !world.hook.cast) {
    world.hook.cast = true;
    world.hook.sinking = true;
    world.hook.depth = 0;
  }

  if (world.hook.cast) {
    if (world.hook.sinking) {
      world.hook.depth += 260 * dt;
      world.hook.y = ROD.tipY + world.hook.depth;
      if (world.hook.y > FIELD.height - 30) world.hook.sinking = false;
    }
    if (world.hooked && world.hooked.state === FISH_STATE.HOOKED) {
      const rod = rodEntry(world.rodLevel);
      if (held.has('KeyR') || held.has('ArrowUp') || held.has('KeyW')) {
        world.hook.depth -= 200 * rod.pullMul * dt;
        world.hook.y = ROD.tipY + Math.max(0, world.hook.depth);
        if (world.hook.depth <= 0) {
          const kind = FISH_KINDS[world.hooked.kind];
          world.money += kind.value;
          world.caught += 1;
          world.hooked = null;
          world.hook.cast = false;
        }
      }
    } else {
      world.hook.x = ROD.tipX + 34 + Math.sin(world.time * 1.4) * 18;
    }
  }

  world.biteTimer -= dt;
  if (world.biteTimer <= 0 && !world.hooked) {
    spawnFish(world);
    world.biteTimer = 1.5 + world.random() * 3;
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (world.hook.cast && !world.hooked && !world.hook.sinking) {
        const dx = f.x - world.hook.x;
        const dy = f.y - world.hook.y;
        if (dx * dx + dy * dy < (f.size + 14) * (f.size + 14)) {
          f.state = FISH_STATE.BITING;
          f.stateTime = FISH.biteWindow;
        }
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.stateTime -= dt;
      if (f.stateTime <= 0) f.state = FISH_STATE.ESCAPING;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * 2 * dt;
      if (f.x < -60 || f.x > FIELD_W + 60) f.state = FISH_STATE.IDLE;
    }
  }
  world.fish = world.fish.filter((f) => f.state !== FISH_STATE.IDLE || f.x > -60 && f.x < FIELD_W + 60);

  if (world.hooked) {
    const f = world.hooked;
    f.stateTime -= dt;
    if (f.stateTime <= 0) {
      world.hooked = null;
      world.hook.cast = false;
      world.hook.sinking = true;
      f.state = FISH_STATE.ESCAPING;
    }
  } else {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.BITING) {
        const bait = baitEntry(world.baitLevel);
        if (world.random() < 0.5 * bait.biteMul * dt) {
          f.state = FISH_STATE.HOOKED;
          f.stateTime = 2.2;
          world.hooked = f;
        }
      }
    }
  }

  if (pressed.has(2) && world.hooked && world.hooked.state === FISH_STATE.HOOKED) {
    world.hooked.stateTime = Math.min(world.hooked.stateTime, 0.35);
  }

  if (world.caught > 0 && world.caught % LEVEL_UP === 0 && !world.levelFlash) {
    world.levelFlash = true;
  }
}
