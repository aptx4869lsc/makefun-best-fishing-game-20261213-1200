import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9a066', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d52', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5c', size: 36 },
  { name: 'Gar', value: 22, color: '#6f8f6a', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP.bait,
    cast: false,
    hookY: ROD.tipY,
    hookX: ROD.tipX,
    fish: [],
    caught: [],
    log: [],
    bite: null,
    biteTimer: 0,
    hooked: null,
    escape: null,
    reelPulse: 0,
    dayTime: DAY_SECONDS,
    message: '',
    messageTimer: 0,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    kind,
    size,
    x: 120 + world.random() * 1200,
    y: 260 + world.random() * 480,
    dir: world.random() < 0.5 ? -1 : 1,
    speed: 30 + world.random() * 50,
    state: FISH_STATE.IDLE,
    value: Math.round(kind.value * (size / kind.size)),
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.dayTime = DAY_SECONDS;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hookX = ROD.tipX;
  world.bite = null;
  world.hooked = null;
  world.escape = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressedActions().includes(16)) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressedActions().includes(32)) {
      Object.assign(world, createWorld(1));
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressedActions().includes(4)) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  world.dayTime -= dt;
  if (world.dayTime <= 0) endDay(world);

  const pressed = input.pressedActions();
  if (pressed.includes(1) && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookY = ROD.tipY;
  }
  if (world.cast && !world.hooked) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > FIELD_H) world.hookY = FIELD_H;
    checkBite(world);
  }
  if (world.hooked) {
    reelFish(world, input, dt);
  }
  moveFish(world, dt);
  if (world.messageTimer > 0) world.messageTimer -= dt;
}

const FIELD_H = 780;

function checkBite(world) {
  if (world.bite) return;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - world.hookX;
    const dy = f.y - world.hookY;
    if (dx * dx + dy * dy < 900) {
      f.state = FISH_STATE.BITING;
      world.bite = f;
      world.biteTimer = FISH.biteWindow;
      return;
    }
  }
}

function reelFish(world, input, dt) {
  const f = world.hooked;
  world.reelPulse = input.isDown(2) ? 1 : Math.max(0, world.reelPulse - dt * 3);
  if (input.isDown(2)) {
    f.y -= 120 * dt * world.rod.pullMul;
    f.x += Math.sin(world.time * 6) * 40 * dt;
  }
  if (world.random() < 0.02 * (1 - world.rod.pullMul * 0.3)) {
    world.escape = f;
    f.state = FISH_STATE.ESCAPING;
    world.hooked = null;
    world.message = 'It got away!';
    world.messageTimer = 2;
    return;
  }
  if (f.y <= ROD.tipY + 20) {
    catchFish(world, f);
  }
}

function catchFish(world, f) {
  world.money += f.value;
  world.caught.push(f);
  world.log.push({ day: world.day, name: f.kind.name, value: f.value });
  world.message = `${f.kind.name} +$${f.value}`;
  world.messageTimer = 2;
  f.state = FISH_STATE.IDLE;
  f.y = 260 + world.random() * 480;
  world.hooked = null;
  world.cast = false;
  world.hookY = ROD.tipY;
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.HOOKED || f.state === FISH_STATE.BITING) continue;
    f.x += f.dir * f.speed * dt;
    if (f.x < 100) { f.x = 100; f.dir = 1; }
    if (f.x > 1340) { f.x = 1340; f.dir = -1; }
    f.y += Math.sin(world.time * 2 + f.x) * 10 * dt;
  }
  if (world.bite) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      world.bite.state = FISH_STATE.IDLE;
      world.bite = null;
    }
  }
}

function endDay(world) {
  world.money -= DOCK_FEE;
  world.log.push({ day: world.day, name: 'dock fee', value: -DOCK_FEE });
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
  } else {
    world.state = STATE_SHOP;
  }
}
