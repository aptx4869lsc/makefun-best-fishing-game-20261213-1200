import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d5a2', size: 18 },
  { name: 'Bass', value: 9, color: '#5d8aa2', size: 26 },
  { name: 'Catfish', value: 14, color: '#8a7f6a', size: 34 },
  { name: 'Gar', value: 22, color: '#6b8e83', size: 40 },
  { name: 'Garpike', value: 40, color: '#4a7c59', size: 46 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    seed,
    random,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    rodLevel: 0,
    caught: [],
    totalValue: 0,
    cast: false,
    hookY: ROD.tipY,
    hookTarget: ROD.tipY,
    line: [],
    fish: [],
    hooked: null,
    biteTimer: 0,
    pull: 0,
    escapeTimer: 0,
    message: '',
    messageTimer: 0,
    dayWorth: 0,
    dayCaught: 0,
    dayValue: 0,
  };
  for (let i = 0; i < 14; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 400,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
  });
}

const FIELD_W = 1280;

export function step(world, dt, actions) {
  if (world.messageTimer > 0) world.messageTimer -= dt;
  if (world.state === STATE_TITLE) {
    if (actions & ACTION_START) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (actions & ACTION_RESTART) {
      const seed = world.seed + 1;
      Object.assign(world, createWorld(seed));
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (actions & ACTION_UPGRADE) buy(world);
    if (actions & ACTION_SHOP) world.state = STATE_PLAY;
    return;
  }
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  if (actions & ACTION_SHOP) { world.state = STATE_SHOP; return; }
  if (actions & ACTION_CAST && !world.cast && world.bait > 0) {
    world.cast = true;
    world.bait--;
    world.hookY = ROD.tipY;
    world.hookTarget = 200 + world.random() * 400;
    world.line = [];
    world.hooked = null;
    world.biteTimer = 0.4 + world.random() * 1.6;
  }
  if (world.cast) {
    if (world.hooked && world.hooked.state === FISH_STATE.HOOKED) {
      if (actions & ACTION_REEL) {
        world.pull += 90 * dt;
        world.hookY -= 200 * dt * (1 + world.pull / 120);
      } else {
        world.pull = Math.max(0, world.pull - 40 * dt);
        world.hookY += 30 * dt;
      }
      world.hookY = Math.max(120, Math.min(660, world.hookY));
      if (world.hookY <= 130) {
        catchFish(world);
      }
      if (world.hooked) {
        world.hooked.x = ROD.tipX;
        world.hooked.y = world.hookY;
      }
    } else {
      const dy = world.hookTarget - world.hookY;
      if (Math.abs(dy) > 4) world.hookY += Math.sign(dy) * 260 * dt;
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        const candidates = world.fish.filter((f) => Math.abs(f.y - world.hookY) < 40 && f.state === FISH_STATE.IDLE);
        if (candidates.length > 0) {
          const f = candidates[Math.floor(world.random() * candidates.length)];
          f.state = FISH_STATE.BITING;
          f.biteTimer = FISH.biteWindow;
          world.hooked = f;
        }
      }
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
      f.y += Math.sin(world.time * 2 + f.x) * 8 * dt;
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
        f.vx = (world.random() - 0.5) * FISH.escapeSpeed;
        if (world.hooked === f) {
          world.hooked = null;
          world.cast = false;
          world.hookY = ROD.tipY;
        }
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += 20 * dt;
      if (f.y > 680) { f.state = FISH_STATE.IDLE; f.y = 200 + world.random() * 400; f.vx = (world.random() - 0.5) * 60; }
    }
  }
}

function catchFish(world) {
  const f = world.hooked;
  if (!f) return;
  world.caught.push({ name: f.kind.name, value: f.kind.value, size: f.size });
  world.totalValue += f.kind.value;
  world.dayValue += f.kind.value;
  world.dayCaught++;
  world.message = `Caught a ${f.kind.name}! +$${f.kind.value}`;
  world.messageTimer = 2;
  f.state = FISH_STATE.IDLE;
  f.y = 200 + world.random() * 400;
  f.vx = (world.random() - 0.5) * 60;
  world.hooked = null;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.pull = 0;
}

function endDay(world) {
  world.dayWorth = world.dayValue - DOCK_FEE;
  world.money += world.dayWorth;
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} worth $${world.dayWorth}`;
  world.messageTimer = 3;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayValue = 0;
  world.dayCaught = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < 14; i++) spawnFish(world);
}

export function buy(world) {
  const next = [SHOP.rod, SHOP.rod2, SHOP.rod3][world.rodLevel + 1];
  if (next && world.money >= next.price) {
    world.money -= next.price;
    world.rodLevel++;
    world.rod = next;
    world.message = `Bought ${next.name}`;
    world.messageTimer = 2;
  }
}

export function dayWorth(world) { return world.dayWorth; }
