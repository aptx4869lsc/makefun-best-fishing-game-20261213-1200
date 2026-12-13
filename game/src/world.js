import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#c9a227', size: 20 },
  { name: 'Bass', value: 9, color: '#4f7a4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 38 },
  { name: 'Gar', value: 22, color: '#5f7d6a', size: 44 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    cast: false,
    hookY: ROD.tipY,
    hookTargetY: ROD.tipY,
    fish: [],
    hooked: null,
    biteTimer: 0,
    biteWindow: 0,
    pull: 0,
    random: createRandom(seed),
    log: [],
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hookTargetY = ROD.tipY;
  world.fish = [];
  world.hooked = null;
  world.dayCaught = [];
  world.dayEarned = 0;
  spawnFish(world, 3);
}

function spawnFish(world, count) {
  for (let i = 0; i < count; i++) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      kind,
      x: 80 + world.random() * (FIELD_W - 160),
      y: 200 + world.random() * 480,
      vx: (world.random() - 0.5) * 60,
      state: FISH_STATE.IDLE,
      size: kind.size + (world.random() - 0.5) * 8,
    });
  }
}

const FIELD_W = 1440;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.actions & ACTION_RESTART) {
      const seed = (world.random() * 1e9) | 0;
      Object.assign(world, createWorld(seed));
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  if (input.actions & ACTION_SHOP) { world.state = STATE_SHOP; return; }

  if (!world.cast) {
    if (input.actions & ACTION_CAST) {
      world.cast = true;
      world.hookTargetY = 300 + world.random() * 380;
    }
  } else if (world.hooked) {
    if (input.actions & ACTION_REEL) world.pull += 90 * dt;
    else world.pull -= 40 * dt;
    world.pull = Math.max(0, Math.min(140, world.pull));
    world.hooked.tension = (world.hooked.tension ?? 0) + (world.pull - 55) * dt;
    world.hooked.tension = Math.max(0, Math.min(100, world.hooked.tension));
    if (world.hooked.tension >= 100) {
      world.hooked.state = FISH_STATE.ESCAPING;
      world.hooked.vy = -FISH.escapeSpeed;
      world.hooked = null;
      world.pull = 0;
    }
  } else {
    const dy = world.hookTargetY - world.hookY;
    if (Math.abs(dy) > 4) world.hookY += Math.sign(dy) * PLAYER.lineSpeed * dt;
    else {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) tryBite(world);
    }
  }
  updateFish(world, dt);
}

function tryBite(world) {
  const near = world.fish.filter((f) => Math.abs(f.y - world.hookY) < 60 && f.state === FISH_STATE.IDLE);
  if (near.length === 0) { world.biteTimer = 0.4; return; }
  const target = near[Math.floor(world.random() * near.length)];
  target.state = FISH_STATE.BITING;
  world.biteWindow = FISH.biteWindow;
  world.hooked = target;
}

function updateFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += f.vy * dt;
      f.vy += 200 * dt;
      if (f.y > 820) f.state = FISH_STATE.IDLE;
      continue;
    }
    if (f === world.hooked) {
      f.y -= world.pull * dt * 0.6;
      if (f.y < 160) catchFish(world, f);
      continue;
    }
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.state === FISH_STATE.BITING) {
      world.biteWindow -= dt;
      if (world.biteWindow <= 0) { f.state = FISH_STATE.IDLE; if (world.hooked === f) world.hooked = null; }
    }
  }
}

function catchFish(world, f) {
  f.state = FISH_STATE.IDLE;
  world.hooked = null;
  world.pull = 0;
  world.dayCaught.push(f.kind.name);
  world.dayEarned += f.kind.value;
  world.money += f.kind.value;
  world.log.push(`Day ${world.day}: caught ${f.kind.name} (+$${f.kind.value})`);
}

function endDay(world) {
  world.money -= DOCK_FEE;
  world.log.push(`Day ${world.day} worth: $${world.dayEarned - DOCK_FEE}`);
  if (world.day >= MAX_DAY || world.money < 0) {
    world.state = STATE_OVER;
  } else {
    world.state = STATE_SHOP;
  }
}
