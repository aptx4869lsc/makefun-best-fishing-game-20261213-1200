import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 8, color: '#5aa469', size: 22 },
  { name: 'Bass', value: 18, color: '#8a6f4b', size: 32 },
  { name: 'Catfish', value: 40, color: '#6b5b7a', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    coins: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    value: 0,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    cast: false,
    hook: { x: ROD.tipX, y: ROD.tipY, vy: 0 },
    fish: [],
    log: [],
    message: '',
    random,
  };
  return world;
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.cast = false;
  world.hook = { x: ROD.tipX, y: ROD.tipY, vy: 0 };
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size * (0.8 + world.random() * 0.5);
  world.fish.push({
    x: 120 + world.random() * 1200,
    y: 200 + world.random() * 520,
    vx: (world.random() - 0.5) * 60,
    vy: (world.random() - 0.5) * 20,
    size,
    kind: FISH_KINDS.indexOf(kind),
    state: FISH_STATE.IDLE,
    value: Math.round(kind.value * (size / kind.size)),
    color: kind.color,
    t: 0,
  });
}

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.anyPressed(new Set(['Enter', 'Space']))) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.anyPressed(new Set(['KeyN', 'Enter']))) {
      const fresh = createWorld(1);
      Object.assign(world, fresh);
      world.state = STATE_TITLE;
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.anyPressed(new Set(['KeyB', 'Escape']))) { world.state = STATE_PLAY; }
    if (input.isPressed('KeyU')) buyRod(world);
    if (input.isPressed('KeyI')) buyBait(world);
    return;
  }

  world.time += dt;
  if (input.anyPressed(new Set(['Space', 'KeyC'])) && !world.cast) {
    world.cast = true;
    world.hook.vy = PLAYER.lineSpeed;
  }
  if (world.cast) {
    world.hook.y += world.hook.vy * dt;
    if (world.hook.y > 720) { world.cast = false; world.hook.y = ROD.tipY; world.hook.vy = 0; }
  }
  if (input.isDown('KeyR') && world.cast) {
    world.hook.y -= PLAYER.lineSpeed * 1.4 * dt;
    if (world.hook.y < ROD.tipY) {
      world.cast = false;
      world.hook.y = ROD.tipY;
      landFish(world);
    }
  }
  for (const f of world.fish) {
    f.t += dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 80 || f.x > 1360) f.vx *= -1;
    if (f.y < 180 || f.y > 740) f.vy *= -1;
    if (world.cast && f.state === FISH_STATE.IDLE &&
        Math.hypot(f.x - world.hook.x, f.y - world.hook.y) < f.size + 18) {
      f.state = FISH_STATE.BITING;
      f.t = 0;
    }
    if (f.state === FISH_STATE.BITING && f.t > FISH.biteWindow) {
      f.state = FISH_STATE.ESCAPING;
      f.t = 0;
    }
    if (f.state === FISH_STATE.ESCAPING && f.t > 1.2) {
      f.state = FISH_STATE.IDLE;
      f.t = 0;
    }
  }
  if (world.time >= DAY_SECONDS) endDay(world);
}

function landFish(world) {
  let best = null;
  let bestD = 1e9;
  for (const f of world.fish) {
    if (f.state !== FISH_STATE.BITING) continue;
    const d = Math.hypot(f.x - world.hook.x, f.y - world.hook.y);
    if (d < bestD) { bestD = d; best = f; }
  }
  if (!best) { world.message = 'Nothing on the line.'; return; }
  best.state = FISH_STATE.HOOKED;
  world.caught += 1;
  world.value += best.value;
  world.coins += best.value;
  world.log.unshift({ name: FISH_KINDS[best.kind].name, value: best.value });
  world.message = `Caught a ${FISH_KINDS[best.kind].name} worth ${best.value}!`;
  best.state = FISH_STATE.IDLE;
  best.t = 0;
}

function endDay(world) {
  world.state = STATE_SHOP;
  world.coins -= DOCK_FEE;
  world.message = `Day ${world.day} done. Dock fee paid.`;
  world.day += 1;
  if (world.day > MAX_DAY) world.state = STATE_OVER;
}

function buyRod(world) {
  const next = world.rod === SHOP.rod ? SHOP.rod2 : world.rod === SHOP.rod2 ? SHOP.rod3 : null;
  if (!next || world.coins < next.price) { world.message = 'Cannot afford that rod.'; return; }
  world.coins -= next.price;
  world.rod = next;
  world.message = `Bought ${next.name}.`;
}

function buyBait(world) {
  const cost = world.baitKind.price;
  if (world.coins < cost) { world.message = 'Cannot afford bait.'; return; }
  world.coins -= cost;
  world.bait = (world.bait ?? 0) + 10;
  world.baitKind = SHOP.bait3;
  world.message = `Bought bait (${world.bait} left).`;
}
