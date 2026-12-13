import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8c6a0', size: 20 },
  { name: 'Bass', value: 9, color: '#5d7a6a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a6a', size: 40 },
  { name: 'Gar Pike', value: 40, color: '#c9a84a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    hasBait: false,
    hasLine: false,
    caught: [],
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, inWater: false, line: 0 },
    cast: false,
    biteTimer: 0,
    biteFish: null,
    hooked: null,
    escapeTimer: 0,
    dayWorth: 0,
    totalWorth: 0,
    message: 'Press Enter to fish',
    random,
  };
  for (let i = 0; i < 8; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 160 + world.random() * 480,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

const FIELD_W = 1280;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.dayWorth = 0;
  world.hook.inWater = false;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY;
  world.cast = false;
  world.biteFish = null;
  world.hooked = null;
  world.message = 'Cast with Space';
}

export function step(world, dt, actions) {
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      Object.assign(world, createWorld(1234));
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }
  if (actions & ACTION_SHOP) {
    world.state = STATE_SHOP;
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  moveFish(world, dt);
  if (!world.cast) {
    if (actions & ACTION_CAST && world.bait > 0) {
      world.cast = true;
      world.hook.inWater = true;
      world.hook.y = 200;
      world.bait--;
      world.message = 'Waiting for a bite...';
    }
    return;
  }
  if (world.hooked) {
    handleHooked(world, dt, actions);
    return;
  }
  if (world.biteFish) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      world.biteFish.state = FISH_STATE.IDLE;
      world.biteFish = null;
      world.message = 'It got away. Cast again.';
    } else if (actions & ACTION_CAST) {
      world.hooked = world.biteFish;
      world.biteFish.state = FISH_STATE.HOOKED;
      world.biteFish = null;
      world.message = 'Hooked! Reel it in!';
    }
    return;
  }
  world.hook.y += 260 * dt;
  if (world.hook.y > 640) {
    world.hook.y = 640;
    world.biteTimer = 0.4 + world.random() * 1.6;
    const candidates = world.fish.filter((f) => Math.abs(f.x - world.hook.x) < 70 && f.state === FISH_STATE.IDLE);
    if (candidates.length) {
      world.biteFish = candidates[Math.floor(world.random() * candidates.length)];
      world.biteFish.state = FISH_STATE.BITING;
      world.message = 'Bite! Press Space to set the hook!';
    }
  }
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx = -f.vx;
    if (f.state === FISH_STATE.HOOKED || f.state === FISH_STATE.BITING) continue;
    f.y += Math.sin(world.time * 2 + f.x) * 8 * dt;
  }
}

function handleHooked(world, dt, actions) {
  const f = world.hooked;
  const pull = f.kind.pullBase ?? (26 + f.size);
  if (actions & ACTION_REEL || actions & ACTION_CAST) {
    f.y -= 90 * dt;
    world.hook.y = f.y;
  }
  f.y += pull * dt;
  world.hook.y = f.y;
  if (f.y < ROD.tipY + 40) {
    catchFish(world, f);
    return;
  }
  if (f.y > 660) {
    world.hooked = null;
    f.state = FISH_STATE.ESCAPING;
    world.message = 'The line snapped!';
    setTimeout(() => { f.state = FISH_STATE.IDLE; }, 1000);
  }
}

function catchFish(world, f) {
  world.caught.push(f.kind.name);
  world.dayWorth += f.kind.value;
  world.totalWorth += f.kind.value;
  world.log.push({ day: world.day, fish: f.kind.name, value: f.kind.value });
  world.hooked = null;
  f.state = FISH_STATE.IDLE;
  f.x = 80 + world.random() * (FIELD_W - 160);
  f.y = 160 + world.random() * 480;
  world.message = `Caught a ${f.kind.name}! +${f.kind.value}`;
  world.cast = false;
  world.hook.inWater = false;
  world.hook.y = ROD.tipY;
}

function endDay(world) {
  world.dayWorth -= DOCK_FEE;
  world.money += Math.max(0, world.dayWorth);
  world.state = STATE_OVER;
  if (world.day >= MAX_DAY) {
    world.message = `Trip over. You earned $${world.totalWorth}.`;
  } else {
    world.message = `Day ${world.day} done. Worth $${Math.max(0, world.dayWorth)}. Press B for the shop, Enter to fish again.`;
  }
}

export function buy(world, item) {
  const price = SHOP[item]?.price ?? 0;
  if (world.money < price) return false;
  world.money -= price;
  if (item === 'rod2' || item === 'rod3') world.rod = item;
  if (item === 'bait' || item === 'bait2') world.hasBait = true;
  if (item === 'line') world.hasLine = true;
  return true;
}

export function dayWorth(world) {
  return world.dayWorth;
}
