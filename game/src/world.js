import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8c686', size: 20 },
  { name: 'Bass', value: 9, color: '#5d6d7e', size: 28 },
  { name: 'Catfish', value: 14, color: '#8e7355', size: 36 },
  { name: 'Gar', value: 22, color: '#7d6608', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, down: false, caught: null },
    cast: false,
    biteTimer: 0,
    biteFish: null,
    reelPower: 0,
    message: '',
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.fish = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY + 40, down: false, caught: null };
  world.cast = false;
  world.biteTimer = 0;
  world.biteFish = null;
  world.reelPower = 0;
  world.message = `Day ${world.day}: cast with Space`;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const fromLeft = world.random() < 0.5;
  const y = 160 + world.random() * (FIELD_H - 200);
  world.fish.push({
    kind,
    x: fromLeft ? -40 : FIELD_W + 40,
    y,
    vx: (fromLeft ? 1 : -1) * (30 + world.random() * 50),
    state: FISH_STATE.IDLE,
    size: kind.size,
    pull: 0,
    biteDelay: 0.5 + world.random() * 2,
  });
}

const FIELD_W = 1280;
const FIELD_H = 720;

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_SHOP;
    world.message = 'Day over — visit the dock (B)';
    return;
  }

  const held = input.held();
  const pressed = input.pressed();

  if (pressed.has('Space') && !world.cast && !world.hook.caught) {
    world.cast = true;
    world.hook.down = true;
    world.message = 'Line out — wait for a bite';
  }

  if (world.cast && world.hook.down) {
    if (held.has('KeyR') || held.has('ArrowUp') || held.has('KeyW')) {
      world.hook.y -= 420 * dt;
      world.reelPower = Math.min(100, world.reelPower + 60 * dt);
    } else {
      world.reelPower = Math.max(0, world.reelPower - 20 * dt);
    }
    if (world.hook.y < ROD.tipY + 40) {
      world.hook.down = false;
      world.cast = false;
      world.hook.caught = null;
      world.message = 'Line in';
    }
  }

  if (world.random() < 0.02 && world.fish.length < FISH.maxOnLine) spawnFish(world);

  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.state === FISH_STATE.IDLE) {
      f.biteDelay -= dt;
      if (f.biteDelay <= 0 && world.cast && world.hook.down && Math.abs(f.x - world.hook.x) < 30 && Math.abs(f.y - world.hook.y) < 24) {
        f.state = FISH_STATE.BITING;
        world.biteFish = f;
        world.biteTimer = FISH.biteWindow;
        world.message = 'BITE! Reel now (R)';
      }
    } else if (f.state === FISH_STATE.BITING) {
      world.biteTimer -= dt;
      if (world.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.biteFish = null;
        world.message = 'It got away';
      }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.pull += dt;
      const struggle = Math.sin(f.pull * 6) * FISH.pullSpread;
      world.hook.x = ROD.tipX + struggle * 0.3;
      world.hook.y = Math.max(ROD.tipY + 60, world.hook.y - 20 * dt);
      if (world.hook.y <= ROD.tipY + 50) {
        world.caught.push(f.kind);
        world.money += f.kind.value;
        world.message = `Caught a ${f.kind.name} (+$${f.kind.value})`;
        world.fish = world.fish.filter((x) => x !== f);
        world.hook.caught = null;
        world.cast = false;
        world.hook.down = false;
      }
    }
  }

  if (world.biteFish && (held.has('KeyR') || held.has('ArrowUp') || held.has('KeyW'))) {
    world.biteFish.state = FISH_STATE.HOOKED;
    world.biteFish.pull = 0;
    world.biteFish.pullBase = FISH.pullBase;
    world.biteFish = null;
    world.message = 'Hook set!';
  }

  world.fish = world.fish.filter((f) => f.x > -60 && f.x < FIELD_W + 60);
}

export function buy(world, item) {
  if (world.money < item.price) {
    world.message = 'Not enough money';
    return false;
  }
  world.money -= item.price;
  world.message = `Bought ${item.name}`;
  return true;
}

export function dayWorth(world) {
  return world.caught.reduce((sum, k) => sum + k.value, 0);
}
