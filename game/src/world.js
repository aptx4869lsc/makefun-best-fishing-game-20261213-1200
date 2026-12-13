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
  { name: 'Bass', value: 9, color: '#4f7f4f', size: 26 },
  { name: 'Catfish', value: 14, color: '#6b6b6b', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a5b', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    worth: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    random,
  };
  return world;
}

export function startDay(world) {
  world.time = 0;
  world.cast = false;
  world.hookY = ROD.tipY;
  world.fish = [];
  for (let i = 0; i < 4 + world.day; i++) {
    const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
    world.fish.push({
      x: ROD.tipX + (world.random() - 0.5) * 500,
      y: FIELD.waterY + 80 + world.random() * 500,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      state: FISH_STATE.IDLE,
      bite: 0,
      vx: (world.random() - 0.5) * 40,
    });
  }
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.isPressed('Enter')) { world.state = STATE_PLAY; startDay(world); }
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.isPressed('KeyP')) {
      world.state = STATE_TITLE;
      world.day = 1; world.money = START_MONEY; world.bait = START_BAIT;
      world.caught = 0; world.worth = 0;
    }
    return;
  }
  if (input.isPressed('KeyB')) { world.state = world.state === STATE_SHOP ? STATE_PLAY : STATE_SHOP; return; }
  if (world.state === STATE_SHOP) return;

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.money -= DOCK_FEE;
    world.worth += world.money;
    if (world.day >= MAX_DAY) { world.state = STATE_OVER; return; }
    world.day += 1;
    startDay(world);
    return;
  }

  if (!world.cast) {
    if (input.isPressed('Space')) {
      world.cast = true;
      world.hookY = ROD.tipY;
      world.bait -= 1;
    }
    return;
  }

  if (input.isDown('KeyR')) {
    world.hookY -= PLAYER.lineSpeed * dt * world.rod.pullMul;
    for (const f of world.fish) {
      if (f.state === FISH_STATE.HOOKED) {
        f.y = world.hookY;
        f.x += (ROD.tipX - f.x) * dt * 2;
      }
    }
    if (world.hookY <= ROD.tipY + 20) {
      const hooked = world.fish.find((f) => f.state === FISH_STATE.HOOKED);
      if (hooked) {
        world.money += hooked.value;
        world.caught += 1;
        hooked.state = FISH_STATE.IDLE;
      }
      world.cast = false;
      world.hookY = ROD.tipY;
    }
    return;
  }

  world.hookY += PLAYER.lineSpeed * dt * 0.6;
  if (world.hookY > FIELD.height - 20) { world.cast = false; world.hookY = ROD.tipY; return; }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE && Math.abs(f.x - ROD.tipX) < 30 && Math.abs(f.y - world.hookY) < 40) {
      f.state = FISH_STATE.BITING;
      f.bite = FISH.biteWindow;
    }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) { f.state = FISH_STATE.ESCAPING; f.vx = (world.random() - 0.5) * FISH.escapeSpeed; }
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      if (Math.abs(f.x - ROD.tipX) > 500) f.state = FISH_STATE.IDLE;
    }
  }
}
