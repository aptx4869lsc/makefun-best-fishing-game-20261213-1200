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
  { name: 'Bass', value: 9, color: '#4f7d5a', size: 28 },
  { name: 'Pike', value: 16, color: '#3d6b6b', size: 38 },
  { name: 'Catfish', value: 24, color: '#6b5a4a', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: START_BAIT,
    bait: 'bait',
    caught: [],
    fish: [],
    hookY: ROD.tipY,
    cast: false,
    biteTimer: 0,
    hooked: null,
    escapeTimer: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 14; i++) world.fish.push(makeFish(random, world));
  return world;
}

function makeFish(random, world) {
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  return {
    kind,
    x: 80 + random() * (FIELD_W - 160),
    y: 200 + random() * 440,
    dir: random() < 0.5 ? -1 : 1,
    speed: 30 + random() * 50,
    state: FISH_STATE.IDLE,
    size: kind.size,
    value: kind.value,
    color: kind.color,
    name: kind.name,
    wiggle: random() * Math.PI * 2,
  };
}

const FIELD_W = 1280;

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.hooked = null;
  world.biteTimer = 0;
  world.escapeTimer = 0;
  world.fish = [];
  for (let i = 0; i < 14; i++) world.fish.push(makeFish(world.random, world));
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  for (const fish of world.fish) {
    fish.wiggle += dt * 6;
    if (fish.state === FISH_STATE.IDLE) {
      fish.x += fish.dir * fish.speed * dt;
      if (fish.x < 60 || fish.x > FIELD_W - 60) fish.dir *= -1;
      fish.y += Math.sin(fish.wiggle) * 8 * dt;
    }
  }
  if (input.wasPressed([[ACTION_CAST, 'Space', 'KeyC']]) && !world.cast && !world.hooked) {
    world.cast = true;
    world.hookY = ROD.tipY;
    world.biteTimer = 0.4 + world.random() * 1.6;
  }
  if (world.cast && !world.hooked) {
    world.hookY += PLAYER.lineSpeed * dt;
    if (world.hookY > 660) { world.cast = false; world.hookY = ROD.tipY; }
    world.biteTimer -= dt;
    if (world.biteTimer <= 0) {
      const near = world.fish.filter((f) => Math.abs(f.x - ROD.tipX) < 90 && f.y > world.hookY - 60 && f.y < world.hookY + 60);
      if (near.length) {
        const pick = near[Math.floor(world.random() * near.length)];
        pick.state = FISH_STATE.BITING;
        world.hooked = pick;
        world.biteTimer = FISH.biteWindow;
      } else {
        world.biteTimer = 0.6 + world.random() * 1.2;
      }
    }
  }
  if (world.hooked) {
    const fish = world.hooked;
    if (fish.state === FISH_STATE.BITING) {
      world.biteTimer -= dt;
      fish.x += (ROD.tipX - fish.x) * dt * 2;
      if (world.biteTimer <= 0) {
        fish.state = FISH_STATE.ESCAPING;
        world.escapeTimer = 1.0;
        world.message = 'It got away!';
      }
    } else if (fish.state === FISH_STATE.ESCAPING) {
      fish.y += FISH.escapeSpeed * dt;
      world.escapeTimer -= dt;
      if (world.escapeTimer <= 0) {
        fish.state = FISH_STATE.IDLE;
        world.hooked = null;
        world.message = '';
      }
    }
    if (input.isDown([[ACTION_REEL, 'KeyR', 'ArrowUp', 'KeyW']]) && fish.state === FISH_STATE.BITING) {
      fish.state = FISH_STATE.HOOKED;
      world.message = 'Hooked!';
    }
  }
  if (world.hooked && world.hooked.state === FISH_STATE.HOOKED) {
    const fish = world.hooked;
    fish.y -= PLAYER.lineSpeed * dt * (SHOP[world.rod].pullMul);
    fish.x += (ROD.tipX - fish.x) * dt * 3;
    if (fish.y <= ROD.tipY + 20) {
      world.caught.push(fish);
      world.money += fish.value;
      world.message = 'Caught a ' + fish.name + ' (+' + fish.value + ')';
      fish.state = FISH_STATE.IDLE;
      fish.y = 200 + world.random() * 440;
      world.hooked = null;
      world.cast = false;
      world.hookY = ROD.tipY;
    }
  }
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.message = 'Day ' + world.day + ' done';
  }
}

export function buy(world, item) {
  const price = SHOP[item].price;
  if (world.money < price) { world.message = 'Not enough coin'; return false; }
  world.money -= price;
  if (item.startsWith('rod')) world.rod = item;
  else world.bait = item;
  world.message = 'Bought ' + SHOP[item].name;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((sum, f) => sum + f.value, 0);
}

export function nextDay(world) {
  world.day += 1;
  world.money -= DOCK_FEE;
  world.caught = [];
  if (world.day > MAX_DAY) world.state = STATE_OVER;
  else startDay(world);
}
