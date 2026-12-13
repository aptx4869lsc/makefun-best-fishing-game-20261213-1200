import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8aa8', size: 24 },
  { name: 'Catfish', value: 14, color: '#8a7f6d', size: 34 },
  { name: 'Gar', value: 22, color: '#6b8e6b', size: 42 },
  { name: 'Sturgeon', value: 40, color: '#9aa5b1', size: 46 },
];

export function createWorld(seed = 1) {
  const rnd = createRandom(seed);
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    caught: [],
    fish: [],
    hookY: ROD.tipY + 20,
    cast: false,
    hooked: null,
    biteTimer: 0,
    biteFish: null,
    reelPulse: 0,
    log: [],
    rnd,
    over: false,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hooked = null;
  world.biteFish = null;
  world.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.rnd() * FISH_KINDS.length)];
  const depth = 140 + world.rnd() * 460;
  world.fish.push({
    kind,
    x: 120 + world.rnd() * 1000,
    y: FIELD_waterY() + depth,
    vx: (world.rnd() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    size: kind.size,
    value: kind.value,
    color: kind.color,
    name: kind.name,
    biteAt: 0,
  });
}

function FIELD_waterY() { return 96; }

export function step(world, input, dt) {
  if (world.state === STATE_PLAY) stepPlay(world, input, dt);
}

function stepPlay(world, input, dt) {
  world.time += dt;
  const pressed = input.pressed();
  if (pressed.has(ACTION_CAST) && !world.cast && world.bait > 0) {
    world.cast = true;
    world.hookY = ROD.tipY + 20;
    world.bait--;
  }
  if (world.cast && pressed.has(ACTION_REEL)) {
    world.hookY -= PLAYER.lineSpeed * dt * (world.rod ? world.rod.pullMul : 1);
    if (world.hookY < ROD.tipY + 20) {
      world.cast = false;
      world.hookY = ROD.tipY + 20;
    }
  }
  if (world.cast && !world.hooked) {
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - ROD.tipX;
      const dy = f.y - world.hookY;
      if (Math.abs(dx) < 40 && Math.abs(dy) < 30) {
        f.state = FISH_STATE.BITING;
        f.biteAt = world.time + 0.4 + world.rnd() * 0.8;
        world.biteFish = f;
        break;
      }
    }
  }
  if (world.biteFish && world.time >= world.biteFish.biteAt && world.biteFish.state === FISH_STATE.BITING) {
    if (input.pressed().has(ACTION_REEL)) {
      world.biteFish.state = FISH_STATE.HOOKED;
      world.hooked = world.biteFish;
    } else {
      world.biteFish.state = FISH_STATE.ESCAPING;
      world.biteFish = null;
    }
  }
  if (world.hooked) {
    const f = world.hooked;
    f.x += (ROD.tipX - f.x) * dt * 2;
    f.y += (world.hookY - f.y) * dt * 2;
    if (input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW')) {
      world.hookY -= 300 * dt;
    }
    if (world.hookY <= ROD.tipY + 24) {
      world.caught.push(f);
      world.money += f.value;
      world.log.push({ day: world.day, name: f.name, value: f.value });
      f.state = FISH_STATE.IDLE;
      f.x = 120 + world.rnd() * 1000;
      f.y = FIELD_waterY() + 200 + world.rnd() * 300;
      world.hooked = null;
      world.biteFish = null;
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > 1180) f.vx *= -1;
    }
  }
  if (world.time >= DAY_SECONDS) endDay(world);
}

function endDay(world) {
  world.day++;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.over = true;
    return;
  }
  world.money -= DOCK_FEE;
  startDay(world);
}

export function dayWorth(world) {
  return world.caught.reduce((s, f) => s + f.value, 0);
}

export function buy(world, item) {
  if (world.money >= item.price) {
    world.money -= item.price;
    if (item.pullMul) world.rod = item;
    else world.bait += item.count;
    return true;
  }
  return false;
}

export function nextDay(world) {
  if (world.state === STATE_OVER) {
    world.state = STATE_TITLE;
    world.day = 1;
    world.money = START_MONEY;
    world.bait = START_BAIT;
    world.caught = [];
    world.log = [];
    world.over = false;
  }
}
