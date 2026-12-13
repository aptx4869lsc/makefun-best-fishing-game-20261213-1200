import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a441', size: 20 },
  { name: 'Bass', value: 9, color: '#4a7c59', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8a9a6b', size: 42 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    fish: [],
    hooked: null,
    lineY: ROD.tipY + 40,
    cast: false,
    biteTimer: 0,
    biteFish: null,
    escapeTimer: 0,
    caught: [],
    dayWorth: 0,
    totalWorth: 0,
    log: [],
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.fish = [];
  world.hooked = null;
  world.cast = false;
  world.biteTimer = 0;
  world.biteFish = null;
  world.escapeTimer = 0;
  world.caught = [];
  world.dayWorth = 0;
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 380,
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 2 + world.random() * 6,
    timer: 0,
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressed(16)) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressed(32)) {
      const fresh = createWorld(1);
      Object.assign(world, fresh);
      world.state = STATE_TITLE;
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressed(4)) world.state = STATE_PLAY;
    if (input.pressed(8)) {
      if (world.money >= 40 && world.rod === SHOP.rod) { world.money -= 40; world.rod = SHOP.rod2; }
      else if (world.money >= 120 && world.rod === SHOP.rod2) { world.money -= 120; world.rod = SHOP.rod3; }
      else if (world.money >= 5 && world.bait === SHOP.bait) { world.money -= 5; world.bait = SHOP.bait2; }
      else if (world.money >= 12 && world.bait === SHOP.bait2) { world.money -= 12; world.bait = SHOP.bait3; }
    }
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.dayWorth = world.caught.reduce((s, f) => s + f.kind.value, 0);
    world.totalWorth += world.dayWorth;
    world.log.unshift(`Day ${world.day}: caught ${world.caught.length} fish, worth $${world.dayWorth}`);
    if (world.day >= MAX_DAY) world.state = STATE_OVER;
    return;
  }

  if (input.pressed(1) && !world.cast) {
    world.cast = true;
    world.lineY = ROD.tipY + 40;
    world.biteTimer = 1.0 + world.random() * 2.0;
    world.biteFish = null;
  }

  if (world.cast) {
    world.lineY += 260 * dt;
    if (world.lineY > 620) world.lineY = 620;

    if (!world.biteFish && world.biteTimer > 0) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        const candidates = world.fish.filter((f) => Math.abs(f.x - PLAYER.x) < 120 && f.state === FISH_STATE.IDLE);
        if (candidates.length > 0) {
          const fish = candidates[Math.floor(world.random() * candidates.length)];
          fish.state = FISH_STATE.BITING;
          world.biteFish = fish;
          world.escapeTimer = FISH.biteWindow;
        }
      }
    }

    if (world.biteFish && world.biteFish.state === FISH_STATE.BITING) {
      world.escapeTimer -= dt;
      if (input.held(2)) {
        world.biteFish.state = FISH_STATE.HOOKED;
        world.hooked = world.biteFish;
        world.biteFish = null;
      } else if (world.escapeTimer <= 0) {
        world.biteFish.state = FISH_STATE.ESCAPING;
        world.biteFish.timer = 1.5;
        world.biteFish = null;
      }
    }

    if (world.hooked && world.hooked.state === FISH_STATE.HOOKED) {
      if (input.held(2)) {
        world.lineY -= 180 * dt * world.rod.pullMul;
        if (world.lineY <= ROD.tipY + 30) {
          world.caught.push(world.hooked);
          world.money += world.hooked.kind.value;
          world.hooked = null;
          world.cast = false;
          world.lineY = ROD.tipY + 40;
        }
      } else {
        world.lineY += 60 * dt;
        if (world.lineY > 620) world.lineY = 620;
      }
    }
  }

  for (const fish of world.fish) {
    if (fish.state === FISH_STATE.IDLE) {
      fish.x += fish.vx * dt;
      if (fish.x < 60 || fish.x > FIELD_W - 60) fish.vx *= -1;
    } else if (fish.state === FISH_STATE.ESCAPING) {
      fish.timer -= dt;
      fish.y += 30 * dt;
      if (fish.timer <= 0) fish.state = FISH_STATE.IDLE;
    }
  }
}

export function buy(world, item) {
  if (world.money >= item.price) {
    world.money -= item.price;
    return true;
  }
  return false;
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.kind.value, 0);
}
