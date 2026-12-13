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
  { name: 'Bass', value: 9, color: '#5d8a4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f4f', size: 34 },
  { name: 'Gar', value: 22, color: '#6f7f52', size: 40 },
];

export function createWorld(seed = 1) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    map: 0,
    cast: false,
    hookY: ROD.tipY,
    lineTension: 0,
    fish: [],
    caught: [],
    log: [],
    dayWorth: 0,
    totalWorth: 0,
    seed,
    random: createRandom(seed),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.lineTension = 0;
  world.fish = [];
  world.caught = [];
  world.dayWorth = 0;
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    return;
  }
  if (input.isPressed('Space') || input.isPressed('KeyC')) {
    if (!world.cast && world.bait > 0) {
      world.cast = true;
      world.hookY = ROD.tipY;
      world.bait -= 1;
    }
  }
  if (world.cast) {
    if (input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW')) {
      world.hookY -= PLAYER.lineSpeed * dt;
      world.lineTension = Math.min(100, world.lineTension + 40 * dt);
    } else {
      world.hookY += 60 * dt;
      world.lineTension = Math.max(0, world.lineTension - 20 * dt);
    }
    if (world.hookY > FIELD_H - 20) world.hookY = FIELD_H - 20;
    if (world.hookY < ROD.tipY) world.hookY = ROD.tipY;
    maybeSpawnFish(world, dt);
    updateFish(world, dt);
  }
}

const FIELD_H = 720;

function maybeSpawnFish(world, dt) {
  if (world.fish.length < FISH.maxOnLine && world.random() < 0.02) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      kind,
      x: 100 + world.random() * 1080,
      y: 200 + world.random() * 400,
      state: FISH_STATE.IDLE,
      size: kind.size,
      value: kind.value,
      color: kind.color,
      biteTimer: 0,
      pullDir: world.random() < 0.5 ? -1 : 1,
    });
  }
}

function updateFish(world, dt) {
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += Math.sin(world.time + f.y) * 20 * dt;
      const dx = world.hookY - f.y;
      if (Math.abs(dx) < 30 && world.random() < 0.01) f.state = FISH_STATE.BITING;
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer += dt;
      if (f.biteTimer > FISH.biteWindow) f.state = FISH_STATE.ESCAPING;
      else if (world.lineTension > 20) {
        f.state = FISH_STATE.HOOKED;
        world.caught.push(f);
        world.dayWorth += f.value;
        world.fish.splice(world.fish.indexOf(f), 1);
      }
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += f.pullDir * FISH.escapeSpeed * dt;
      if (f.y > FIELD_H || f.y < 150) world.fish.splice(world.fish.indexOf(f), 1);
    }
  }
}

export function buy(world, item) {
  if (world.money >= item.price) {
    world.money -= item.price;
    if (item === SHOP.rod2) world.rod = SHOP.rod2;
    if (item === SHOP.rod3) world.rod = SHOP.rod3;
    if (item === SHOP.bait || item === SHOP.bait2) world.bait += item.count;
    if (item === SHOP.map) world.map += item.reveal;
    return true;
  }
  return false;
}

export function dayWorth(world) {
  return world.dayWorth;
}

export function nextDay(world) {
  world.day += 1;
  world.money += world.dayWorth - DOCK_FEE;
  world.totalWorth += world.dayWorth;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
  else startDay(world);
}
