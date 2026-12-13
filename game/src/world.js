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
  { name: 'Catfish', value: 14, color: '#6b5b4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8fbfae', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const world = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: 'rod',
    bait: START_BAIT,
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
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  return world;
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + Math.floor(world.random() * 8);
  world.fish.push({
    kind, size,
    x: 80 + world.random() * (FIELD.width - 160),
    y: FIELD.waterY + 60 + world.random() * (FIELD.height - FIELD.waterY - 140),
    vx: (world.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

export function startDay(world) {
  world.day += 1;
  world.time = 0;
  world.caught = [];
  world.fish = [];
  for (let i = 0; i < FISH.maxOnLine; i++) spawnFish(world);
  world.state = STATE_PLAY;
  world.message = `Day ${world.day} — cast and reel before the bell.`;
}

export function step(world, input, dt) {
  if (world.state !== STATE_PLAY) return;
  world.time += dt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }
  moveFish(world, dt);
  moveHook(world, input, dt);
  handleBite(world, input, dt);
}

function moveFish(world, dt) {
  for (const f of world.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
    if (f.state === FISH_STATE.HOOKED && world.hook.caught === f) {
      f.x = world.hook.x;
      f.y = world.hook.y;
    }
  }
}

function moveHook(world, input, dt) {
  const h = world.hook;
  if (!world.cast) return;
  if (input.down('KeyA') || input.down('ArrowLeft')) h.x -= PLAYER.lineSpeed * dt;
  if (input.down('KeyD') || input.down('ArrowRight')) h.x += PLAYER.lineSpeed * dt;
  if (input.down('KeyS') || input.down('ArrowDown')) h.y += PLAYER.lineSpeed * dt;
  if (input.down('KeyW') || input.down('ArrowUp')) h.y -= PLAYER.lineSpeed * dt;
  h.x = Math.max(40, Math.min(FIELD.width - 40, h.x));
  h.y = Math.max(FIELD.waterY + 20, Math.min(FIELD.height - 30, h.y));
}

function handleBite(world, input, dt) {
  const h = world.hook;
  if (!world.cast || h.inWater === false) return;
  if (!world.biteFish) {
    for (const f of world.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - h.x, dy = f.y - h.y;
      if (dx * dx + dy * dy < 900) {
        f.state = FISH_STATE.BITING;
        world.biteFish = f;
        world.biteTimer = FISH.biteWindow;
        break;
      }
    }
  }
  if (world.biteFish) {
    world.biteTimer -= dt;
    if (input.pressed('Space') || input.pressed('KeyC')) {
      world.biteFish.state = FISH_STATE.HOOKED;
      h.caught = world.biteFish;
      world.biteFish = null;
      world.message = 'Hooked! Reel it in.';
    } else if (world.biteTimer <= 0) {
      world.biteFish.state = FISH_STATE.ESCAPING;
      world.biteFish = null;
      world.message = 'It got away.';
    }
  }
  if (h.caught && input.down('KeyR')) {
    h.y -= 260 * dt;
    if (h.y <= FIELD.waterY + 10) catchFish(world);
  }
}

function catchFish(world) {
  const f = world.hook.caught;
  world.caught.push({ name: f.kind.name, value: f.kind.value, size: f.size });
  world.money += f.kind.value;
  world.log.push(`Day ${world.day}: caught ${f.kind.name} for $${f.kind.value}.`);
  world.hook.caught = null;
  world.hook.y = ROD.tipY + 40;
  world.cast = false;
  world.message = `${f.kind.name} on the line — $${f.kind.value}.`;
  f.state = FISH_STATE.IDLE;
}

function endDay(world) {
  world.state = STATE_OVER;
  const worth = dayWorth(world);
  world.message = `Day ${world.day} done. Worth $${worth}.`;
}

export function dayWorth(world) {
  return world.caught.reduce((s, c) => s + c.value, 0) - DOCK_FEE;
}

export function nextDay(world) {
  if (world.day >= MAX_DAY) { world.state = STATE_OVER; return; }
  startDay(world);
}

export function buy(world, item) {
  const price = SHOP[item].price;
  if (world.money < price) { world.message = 'Not enough cash.'; return false; }
  world.money -= price;
  if (item === 'rod' || item === 'rod2' || item === 'rod3') world.rod = item;
  if (item === 'bait' || item === 'bait2' || item === 'bait3') world.bait = item;
  world.message = `Bought ${SHOP[item].name}.`;
  return true;
}
