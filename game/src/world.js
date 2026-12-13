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
  { name: 'Bass', value: 9, color: '#5d8f4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5b73', size: 36 },
  { name: 'Gar', value: 22, color: '#8fbfae', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: [],
    log: [],
    cast: false,
    hookY: ROD.tipY,
    hookTargetY: ROD.tipY,
    fish: [],
    hooked: null,
    biteTimer: 0,
    pull: 0,
    reelIn: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + world.random() * 8;
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 200 + world.random() * 460,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

const FIELD_W = 1440;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

export function step(world, input, dt) {
  world.time += dt;
  if (world.state === STATE_PLAY) stepPlay(world, input, dt);
}

function stepPlay(world, input, dt) {
  if (input.hit(16)) { startDay(world); return; }
  if (input.hit(4)) { world.state = STATE_SHOP; return; }

  if (!world.cast && (input.hit(1) || input.down(1))) {
    world.cast = true;
    world.hookTargetY = 260 + world.random() * 380;
  }
  if (world.cast && !world.hooked) {
    if (input.down(2)) {
      world.hookTargetY -= 260 * dt;
      world.reelIn = 1;
    } else {
      world.reelIn = 0;
    }
    const speed = PLAYER.lineSpeed * (SHOP[world.rod].pullMul || 1);
    world.hookY += (world.hookTargetY - world.hookY) * Math.min(1, dt * 4);
    moveFish(world, dt);
    checkBite(world);
  }
  if (world.hooked) {
    stepHooked(world, input, dt);
  }
  if (world.time >= DAY_SECONDS) endDay(world);
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    f.y += Math.sin(world.time * 2 + f.x) * 6 * dt;
  }
}

function checkBite(world) {
  const bait = SHOP[world.bait] || SHOP.bait;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - ROD.tipX;
    const dy = f.y - world.hookY;
    if (dx * dx + dy * dy < 90 * 90) {
      if (world.random() < 0.02 * bait.biteMul) {
        f.state = FISH_STATE.BITING;
        world.biteTimer = FISH.biteWindow;
        world.hooked = f;
      }
    }
  }
}

function stepHooked(world, input, dt) {
  const f = world.hooked;
  world.biteTimer -= dt;
  if (world.biteTimer <= 0) {
    f.state = FISH_STATE.ESCAPING;
    world.hooked = null;
    world.message = 'It got away!';
    return;
  }
  if (input.down(2)) {
    world.pull += dt * 60;
    f.y -= 40 * dt;
  } else {
    world.pull = Math.max(0, world.pull - dt * 30);
    f.y += 30 * dt;
  }
  if (f.y < ROD.tipY + 20) {
    catchFish(world, f);
  }
}

function catchFish(world, f) {
  f.state = FISH_STATE.IDLE;
  world.hooked = null;
  world.money += f.kind.value;
  world.caught.push({ name: f.kind.name, value: f.kind.value, at: Math.round(world.time) });
  world.log.push(`Day ${world.day}: caught ${f.kind.name} worth $${f.kind.value}`);
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hookTargetY = ROD.tipY;
  world.message = `${f.kind.name} on! +$${f.kind.value}`;
}

function endDay(world) {
  world.state = STATE_OVER;
  world.log.push(`Day ${world.day} ended: bank $${world.money}`);
}
