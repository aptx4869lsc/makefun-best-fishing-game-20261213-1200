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
  { name: 'Catfish', value: 14, color: '#8e6b4c', size: 38 },
  { name: 'Gar', value: 22, color: '#6f8f4f', size: 44 },
  { name: 'Gar Pike', value: 40, color: '#4f7f8f', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    line: SHOP.line,
    caught: [],
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null },
    cast: false,
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    pullTarget: 0,
    message: '',
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.fish = [];
  world.hook.inWater = false;
  world.hook.caught = null;
  world.cast = false;
  world.biteTimer = 0;
  world.biteFish = null;
  world.pull = 0;
  world.message = `Day ${world.day}: cast with Space`;
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.action('Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.action('KeyN')) {
      world.day = 1;
      world.money = START_MONEY;
      world.bait = START_BAIT;
      world.rod = SHOP.rod;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.action('KeyB')) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    world.state = STATE_OVER;
    world.message = `Day ${world.day} done. You caught ${world.caught.length} fish worth $${dayWorth(world)}.`;
    return;
  }

  if (input.action('Space') && !world.cast && world.bait > 0) {
    world.cast = true;
    world.hook.inWater = true;
    world.hook.x = ROD.tipX + (world.random() - 0.5) * 200;
    world.hook.y = FIELD.waterY + 60 + world.random() * 400;
    world.bait--;
    world.message = 'Cast out. Wait for a bite.';
  }

  if (world.cast && !world.hook.caught && !world.biteFish) {
    world.biteTimer += dt;
    if (world.biteTimer > 1 + world.random() * 4) {
      const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
      world.biteFish = { kind, state: FISH_STATE.BITING, timer: FISH.biteWindow, size: kind.size };
      world.message = 'Bite! Reel in with R!';
    }
  }

  if (world.biteFish) {
    world.biteFish.timer -= dt;
    if (input.action('KeyR')) {
      world.biteFish.state = FISH_STATE.HOOKED;
      world.hook.caught = world.biteFish;
      world.biteFish = null;
      world.message = 'Hooked! Keep reeling.';
    } else if (world.biteFish.timer <= 0) {
      world.biteFish.state = FISH_STATE.ESCAPING;
      world.message = 'It got away.';
      world.biteFish = null;
      world.cast = false;
      world.hook.inWater = false;
    }
  }

  if (world.hook.caught) {
    const fish = world.hook.caught;
    world.pull += (world.pullTarget - world.pull) * 0.1;
    if (input.action('KeyR')) {
      world.pullTarget = FISH.pullBase + fish.size * FISH.pullSpread * 0.4;
    } else {
      world.pullTarget = FISH.pullBase;
    }
    world.hook.y -= 120 * dt * (world.pull / 40);
    if (world.hook.y <= ROD.tipY + 20) {
      world.caught.push(fish);
      world.log.push({ day: world.day, name: fish.kind.name, value: fish.kind.value });
      world.money += fish.kind.value;
      world.hook.caught = null;
      world.cast = false;
      world.hook.inWater = false;
      world.message = `Caught a ${fish.kind.name}! +$${fish.kind.value}`;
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
  return world.caught.reduce((sum, f) => sum + f.kind.value, 0);
}
