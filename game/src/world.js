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
  { name: 'Bass', value: 9, color: '#5d8f6b', size: 28 },
  { name: 'Pike', value: 16, color: '#3f6b52', size: 38 },
  { name: 'Gar', value: 28, color: '#8c9a5b', size: 44 },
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
    caught: [],
    dayCaught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, depth: 0, cast: false },
    line: [],
    biteTimer: 0,
    biteFish: null,
    hooked: null,
    message: 'Press SPACE to cast',
    random,
  };
  return world;
}

export function startDay(world) {
  world.dayCaught = [];
  world.time = DAY_SECONDS;
  world.hook.cast = false;
  world.hook.depth = 0;
  world.hook.x = ROD.tipX;
  world.hook.y = ROD.tipY + 40;
  world.biteFish = null;
  world.hooked = null;
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  world.state = STATE_PLAY;
  world.message = 'Day ' + world.day + ' — cast!';
}

function spawnFish(world) {
  const random = world.random;
  const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
  const size = kind.size + (random() - 0.5) * FISH.maxSize * 0.4;
  world.fish.push({
    kind,
    size,
    x: 120 + random() * (FIELD_W - 240),
    y: FIELD_H2(),
    vx: (random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 2 + random() * 6,
    timer: 0,
  });
}

function FIELD_W() { return 1280; }
function FIELD_H2() { return 160 + Math.random() * 480; }

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.isPressed('Space', 'Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.isPressed('KeyN', 'Enter')) {
      world.day = 1;
      world.money = START_MONEY;
      world.rod = SHOP.rod;
      world.bait = SHOP[START_BAIT];
      world.caught = [];
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.isPressed('KeyB', 'Escape')) {
      world.state = STATE_PLAY;
      world.message = 'Back to the water';
    }
    return;
  }

  world.time -= dt;
  if (world.time <= 0) {
    world.state = STATE_OVER;
    world.message = 'Day ' + world.day + ' done';
    return;
  }

  const hook = world.hook;
  if (input.isPressed('Space') && !hook.cast) {
    hook.cast = true;
    hook.depth = 0;
    world.message = 'Line out…';
  }

  if (hook.cast) {
    if (input.isDown('KeyR', 'ArrowUp', 'KeyW')) {
      hook.depth -= PLAYER.lineSpeed * dt;
    } else if (!input.isDown('KeyS', 'ArrowDown', 'KeyW')) {
      hook.depth += 30 * dt;
    }
    hook.depth = Math.max(0, hook.depth);
    hook.x = ROD.tipX + Math.sin(world.time * 1.4) * 18;
    hook.y = ROD.tipY + 40 + hook.depth;

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      f.biteAt -= dt;
      if (f.biteAt <= 0) {
        const dx = f.x - hook.x;
        const dy = f.y - hook.y;
        if (Math.hypot(dx, dy) < 60 && hook.depth > 20) {
          f.state = FISH_STATE.BITING;
          f.timer = FISH.biteWindow / world.bait.biteMul;
          world.biteFish = f;
          world.message = 'BITE! Reel now!';
        } else {
          f.biteAt = 1 + world.random() * 3;
        }
      }
    }

    const biter = world.biteFish;
    if (biter && biter.state === FISH_STATE.BITING) {
      biter.timer -= dt;
      if (input.isDown('KeyR', 'ArrowUp', 'KeyW')) {
        biter.state = FISH_STATE.HOOKED;
        world.hooked = biter;
        world.message = 'Hooked — keep reeling!';
      } else if (biter.timer <= 0) {
        biter.state = FISH_STATE.ESCAPING;
        biter.timer = 1.2;
        world.biteFish = null;
        world.message = 'It got away.';
      }
    }

    if (world.hooked) {
      const h = world.hooked;
      h.x += (hook.x - h.x) * Math.min(1, dt * 6);
      h.y += (hook.y - h.y) * Math.min(1, dt * 6);
      if (input.isDown('KeyR', 'ArrowUp', 'KeyW')) {
        hook.depth -= PLAYER.lineSpeed * 0.7 * dt;
      } else {
        hook.depth += 55 * dt;
      }
      hook.depth = Math.max(0, hook.depth);
      hook.y = ROD.tipY + 40 + hook.depth;
      if (hook.depth <= 0 && input.isDown('KeyR', 'ArrowUp', 'KeyW')) {
        world.caught.push(h.kind.name + ' (' + Math.round(h.size) + 'cm)');
        world.dayCaught.push({ name: h.kind.name, value: h.kind.value, size: h.size });
        world.money += h.kind.value;
        world.fish = world.fish.filter((f) => f !== h);
        world.hooked = null;
        world.message = 'Caught a ' + h.kind.name + '!';
        spawnFish(world);
      }
      if (world.random() < 0.004) {
        world.message = 'The line snaps — lost it!';
        world.hooked = null;
        world.fish = world.fish.filter((f) => f !== h);
        spawnFish(world);
      }
    }

    for (const f of world.fish) {
      if (f.state === FISH_STATE.ESCAPING) {
        f.timer -= dt;
        f.y += 40 * dt;
        if (f.timer <= 0) { f.state = FISH_STATE.IDLE; f.biteAt = 3 + world.random() * 5; }
      } else if (f.state === FISH_STATE.IDLE) {
        f.x += f.vx * dt;
        if (f.x < 100 || f.x > 1180) f.vx *= -1;
      }
    }
  }

  if (input.isPressed('KeyB')) {
    world.state = STATE_SHOP;
    world.message = 'Shop — press B to close';
  }
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item) return false;
  if (world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = item;
  else world.bait = item;
  return true;
}

export function dayWorth(world) {
  return world.dayCaught.reduce((sum, c) => sum + c.value, 0);
}
