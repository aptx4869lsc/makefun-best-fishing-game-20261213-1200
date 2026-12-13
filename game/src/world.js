import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#f0c674', size: 20 },
  { name: 'Bass', value: 9, color: '#5dade2', size: 28 },
  { name: 'Catfish', value: 14, color: '#aeb6bf', size: 38 },
  { name: 'Gar', value: 22, color: '#7b241c', size: 44 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    seed,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null },
    line: [],
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    cast: false,
    reel: false,
    message: 'Press Enter to fish',
    dayWorth: 0,
    totalWorth: 0,
    daySeconds: DAY_SECONDS,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.caught = [];
  world.fish = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null };
  world.line = [];
  world.biteTimer = 0;
  world.biteFish = null;
  world.pull = 0;
  world.cast = false;
  world.reel = false;
  world.message = 'Cast with Space';
  world.dayWorth = 0;
  world.daySeconds = DAY_SECONDS;
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressed('Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressed('KeyN')) startDay(world);
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressed('KeyB')) { world.state = STATE_PLAY; world.message = 'Back to the water'; }
    if (input.pressed('KeyU')) buy(world);
    return;
  }
  if (input.pressed('KeyB')) { world.state = STATE_SHOP; world.message = 'Shop: U to buy, B to leave'; return; }

  world.time += dt;
  if (world.time >= world.daySeconds) {
    world.state = STATE_OVER;
    world.message = `Day ${world.day} done. Worth $${world.dayWorth}. N for next day.`;
    return;
  }

  if (input.pressed('Space') && !world.cast) {
    world.cast = true;
    world.hook.inWater = true;
    world.hook.x = ROD.tipX + (Math.random() - 0.5) * 120;
    world.hook.y = FIELD.waterY + 60 + Math.random() * 200;
    world.biteTimer = 0.8 + Math.random() * 2.2;
    world.message = 'Waiting for a bite...';
  }

  if (world.cast && world.hook.inWater) {
    world.biteTimer -= dt;
    if (world.biteTimer <= 0 && !world.biteFish) {
      const kind = FISH_KINDS[Math.floor(Math.random() * FISH_KINDS.length)];
      world.biteFish = { kind, state: FISH_STATE.BITING, x: world.hook.x, y: world.hook.y, size: kind.size, struggle: 0 };
      world.message = 'Bite! Reel with R!';
    }
    if (world.biteFish && world.biteFish.state === FISH_STATE.BITING) {
      if (input.isDown('KeyR')) {
        world.biteFish.state = FISH_STATE.HOOKED;
        world.hook.caught = world.biteFish;
        world.message = 'Hooked! Keep reeling!';
      } else if (world.time % 0.3 < dt) {
        world.biteFish = null;
        world.biteTimer = 1.5 + Math.random() * 2;
        world.message = 'It got away. Try again.';
      }
    }
    if (world.hook.caught) {
      const f = world.hook.caught;
      if (input.isDown('KeyR')) {
        world.pull += dt * (60 + world.rod.pullMul * 20);
        f.struggle += dt;
        f.x += (Math.random() - 0.5) * 30;
        f.y -= 40 * dt;
        if (f.y < FIELD.waterY + 20 || world.pull > 100) {
          world.caught.push(f);
          world.money += f.kind.value;
          world.dayWorth += f.kind.value;
          world.hook.caught = null;
          world.biteFish = null;
          world.pull = 0;
          world.cast = false;
          world.hook.inWater = false;
          world.message = `Caught a ${f.kind.name}! +$${f.kind.value}`;
        }
      } else {
        world.pull = Math.max(0, world.pull - dt * 30);
        if (world.pull <= 0 && f.struggle > 2.5) {
          world.hook.caught = null;
          world.biteFish = null;
          world.cast = false;
          world.hook.inWater = false;
          world.message = 'Line snapped. Cast again.';
        }
      }
    }
  }
}

export function buy(world) {
  if (world.rod === SHOP.rod && world.money >= SHOP.rod2.price) {
    world.rod = SHOP.rod2; world.money -= SHOP.rod2.price; world.message = 'Bought Tackle Rod'; return;
  }
  if (world.rod === SHOP.rod2 && world.money >= SHOP.rod3.price) {
    world.rod = SHOP.rod3; world.money -= SHOP.rod3.price; world.message = 'Bought Bamboo Rod'; return;
  }
  if (world.bait === SHOP.bait && world.money >= SHOP.bait2.price) {
    world.bait = SHOP.bait2; world.money -= SHOP.bait2.price; world.message = 'Bought Crickets'; return;
  }
  if (world.bait === SHOP.bait2 && world.money >= SHOP.bait3.price) {
    world.bait = SHOP.bait3; world.money -= SHOP.bait3.price; world.message = 'Bought Minnows'; return;
  }
  world.message = 'Nothing to buy right now.';
}

export function dayWorth(world) { return world.dayWorth; }
export function nextDay(world) {
  world.day += 1;
  if (world.day > MAX_DAY) { world.state = STATE_OVER; world.message = 'All days done!'; return; }
  startDay(world);
}
