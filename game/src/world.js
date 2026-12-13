import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d8ea', size: 20 },
  { name: 'Bass', value: 9, color: '#5dade2', size: 28 },
  { name: 'Catfish', value: 14, color: '#85929e', size: 38 },
  { name: 'Gar', value: 22, color: '#aab7b8', size: 44 },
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
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    totalEarned: 0,
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, caught: null },
    biteTimer: 0,
    biteFish: null,
    reelPulse: 0,
    message: '',
    random,
  };
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = FISH.minSize + world.random() * (FISH.maxSize - FISH.minSize);
  const depth = 180 + world.random() * 460;
  world.fish.push({
    kind, size,
    x: 120 + world.random() * 1200,
    y: depth,
    vx: (world.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayEarned = 0;
  world.hook.cast = false;
  world.hook.caught = null;
  world.biteTimer = 0;
  world.biteFish = null;
  world.fish.length = 0;
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

export function nextDay(world) {
  world.day += 1;
  world.money += world.dayEarned - DOCK_FEE;
  world.totalEarned += world.dayEarned;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    return;
  }
  world.state = STATE_SHOP;
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  const hook = world.hook;

  if (input.justPressed('Space') || input.justPressed('KeyC')) {
    if (!hook.cast) {
      hook.cast = true;
      hook.x = ROD.tipX;
      hook.y = ROD.tipY + 20;
    }
  }

  if (hook.cast) {
    const reeling = input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW');
    if (reeling) {
      hook.y -= PLAYER.lineSpeed * dt;
      world.reelPulse = 1;
    } else {
      hook.y += 40 * dt;
    }
    if (hook.y > FIELD.height - 40) hook.y = FIELD.height - 40;
    if (hook.y < ROD.tipY + 30) hook.y = ROD.tipY + 30;

    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - hook.x;
      const dy = f.y - hook.y;
      if (dx * dx + dy * dy < (f.size * 0.6 + HOOK.radius) ** 2) {
        f.state = FISH_STATE.BITING;
        f.biteAt = world.time;
        world.biteFish = f;
        world.biteTimer = FISH.biteWindow;
        break;
      }
    }

    if (world.biteFish) {
      world.biteTimer -= dt;
      const f = world.biteFish;
      f.x += (hook.x - f.x) * 4 * dt;
      f.y += (hook.y - f.y) * 4 * dt;
      if (input.justPressed('Space') || input.justPressed('KeyC')) {
        f.state = FISH_STATE.HOOKED;
        hook.caught = f;
        world.biteFish = null;
      } else if (world.biteTimer <= 0) {
        f.state = FISH_STATE.ESCAPING;
        world.biteFish = null;
      }
    }

    if (hook.caught) {
      const f = hook.caught;
      const pull = FISH.pullBase + f.size * FISH.pullSpread / FISH.maxSize;
      if (reeling) {
        f.x += (hook.x - f.x) * 6 * dt;
        f.y += (hook.y - f.y) * 6 * dt;
        hook.y -= PLAYER.lineSpeed * world.rod.pullMul * dt * 0.4;
      } else {
        f.x += (world.random() - 0.5) * pull * dt;
        f.y += pull * dt;
      }
      if (hook.y <= ROD.tipY + 34) {
        world.caught.push(f);
        world.dayCaught.push(f);
        world.dayEarned += f.kind.value;
        hook.caught = null;
        hook.cast = false;
        hook.y = ROD.tipY + 20;
        spawnFish(world);
      }
    }
  }

  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 80 || f.x > FIELD.width - 80) f.vx *= -1;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      if (f.y > FIELD.height + 60) {
        f.state = FISH_STATE.IDLE;
        f.y = 180 + world.random() * 460;
      }
    }
  }

  if (world.time >= DAY_SECONDS) nextDay(world);
}
