import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

export const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a83c', size: 20 },
  { name: 'Bass', value: 9, color: '#5c8a6b', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6b5c', size: 34 },
  { name: 'Gar', value: 22, color: '#6b8a5c', size: 40 },
  { name: 'Sturgeon', value: 34, color: '#9aa8b5', size: 46 },
];

export function createWorld(seed = 1) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: [],
    dayCaught: [],
    dayValue: 0,
    totalValue: 0,
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 },
    fish: [],
    bite: null,
    reelPulse: 0,
    message: 'Cast with Space. Reel with R.',
    rng: createRandom(seed),
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayCaught = [];
  world.dayValue = 0;
  world.hook = { x: ROD.tipX, y: ROD.tipY, cast: false, depth: 0 };
  world.fish = [];
  world.bite = null;
  for (let i = 0; i < FISH.maxOnLine; i += 1) {
    spawnFish(world);
  }
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.rng() * FISH_KINDS.length)];
  const size = FISH.minSize + world.rng() * (kind.size - FISH.minSize);
  world.fish.push({
    kind,
    size,
    x: 120 + world.rng() * (FIELD.width - 240),
    y: FIELD.waterY + 60 + world.rng() * (FIELD.height - FIELD.waterY - 140),
    vx: (world.rng() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteTimer: 0,
    pull: 0,
  });
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) {
    endDay(world);
    return;
  }
  const hook = world.hook;
  if (input.isDown('Space') && !hook.cast) {
    hook.cast = true;
    hook.depth = 0;
  }
  if (hook.cast) {
    hook.depth += PLAYER.lineSpeed * dt;
    if (hook.depth > FIELD.height - FIELD.waterY - 40) hook.depth = FIELD.height - FIELD.waterY - 40;
    hook.x = ROD.tipX;
    hook.y = FIELD.waterY + hook.depth;
    if (world.bite) {
      const b = world.bite;
      b.biteTimer -= dt;
      if (input.isDown('KeyR')) {
        b.pull += (FISH.pullBase + b.fish.size * FISH.pullSpread / 10) * dt * SHOP[world.rod].pullMul;
        world.reelPulse = 1;
      } else {
        b.pull -= 18 * dt;
      }
      b.pull = Math.max(0, b.pull);
      if (b.pull >= 100) {
        catchFish(world, b.fish);
        world.bite = null;
      } else if (b.biteTimer <= 0) {
        world.bite = null;
        b.fish.state = FISH_STATE.ESCAPING;
        world.message = 'It got away.';
      }
    } else {
      for (const f of world.fish) {
        if (f.state !== FISH_STATE.IDLE) continue;
        const dx = f.x - hook.x;
        const dy = f.y - hook.y;
        if (dx * dx + dy * dy < (f.size + HOOK.radius) * (f.size + HOOK.radius)) {
          f.state = FISH_STATE.BITING;
          world.bite = { fish: f, biteTimer: FISH.biteWindow * SHOP[world.bait].biteMul, pull: 0 };
          world.message = 'Bite! Hold R.';
          break;
        }
      }
    }
  }
  for (const f of world.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.BITING) {
      f.x += f.vx * dt;
      if (f.x < 100 || f.x > FIELD.width - 100) f.vx *= -1;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y -= FISH.escapeSpeed * dt;
      if (f.y < FIELD.waterY - 40) f.state = FISH_STATE.IDLE;
    }
  }
  world.reelPulse = Math.max(0, world.reelPulse - dt * 2);
}

function catchFish(world, fish) {
  fish.state = FISH_STATE.IDLE;
  world.dayCaught.push(fish.kind.name);
  world.dayValue += fish.kind.value;
  world.totalValue += fish.kind.value;
  world.message = `Caught a ${fish.kind.name} (+${fish.kind.value})`;
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.message = `Day ${world.day} done. Dock fee ${DOCK_FEE}.`;
}

export function nextDay(world) {
  world.money += world.dayValue - DOCK_FEE;
  world.day += 1;
  if (world.day > MAX_DAY) {
    world.state = STATE_OVER;
    world.message = `Eight days. You earned ${world.totalValue}.`;
    return;
  }
  startDay(world);
}
