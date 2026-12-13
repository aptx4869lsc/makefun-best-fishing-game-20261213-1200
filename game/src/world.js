import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a76a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8f5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7a6a', size: 34 },
  { name: 'Gar', value: 22, color: '#6a8a8a', size: 40 },
  { name: 'Sturgeon', value: 40, color: '#9aa0a8', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    caught: [],
    log: [],
    hook: { x: ROD.tipX, y: ROD.tipY, active: false, depth: 0 },
    fish: [],
    bite: null,
    tension: 0,
    message: '',
    random,
  };
  for (let i = 0; i < 10; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    kind,
    x: 80 + w.random() * (FIELD_W - 160),
    y: 180 + w.random() * 380,
    vx: (w.random() - 0.5) * 40,
    state: FISH_STATE.IDLE,
    size: kind.size * (0.8 + w.random() * 0.4),
    biteT: 0,
  });
}

const FIELD_W = 1280;

export function step(w, dt, action) {
  if (w.state === STATE_PLAY) stepPlay(w, dt, action);
}

function stepPlay(w, dt, action) {
  w.time += dt;
  moveFish(w, dt);
  moveHook(w, dt, action);
  checkBite(w, action);
  if (w.bite) updateBite(w, dt, action);
}

function moveFish(w, dt) {
  for (const f of w.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
  }
}

function moveHook(w, dt, action) {
  if (!w.hook.active) return;
  const reel = (action & 2) !== 0;
  const speed = PLAYER.lineSpeed * (reel ? w.rod.pullMul : 1);
  w.hook.depth = Math.max(0, w.hook.depth - (reel ? speed : -speed * 0.4) * dt);
  w.hook.y = ROD.tipY + 30 + w.hook.depth;
  w.hook.x = ROD.tipX + Math.sin(w.time * 2) * 6;
}

function checkBite(w, action) {
  if (w.bite) return;
  if (!w.hook.active) return;
  for (const f of w.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    const dx = f.x - w.hook.x;
    const dy = f.y - w.hook.y;
    if (dx * dx + dy * dy < (f.size * 0.6) * (f.size * 0.6)) {
      f.state = FISH_STATE.BITING;
      f.biteT = FISH.biteWindow * w.bait.biteMul;
      w.bite = f;
      w.tension = 0;
      return;
    }
  }
}

function updateBite(w, dt, action) {
  const f = w.bite;
  f.biteT -= dt;
  const reel = (action & 2) !== 0;
  if (reel) w.tension += 30 * dt;
  else w.tension = Math.max(0, w.tension - 20 * dt);
  if (f.biteT <= 0) {
    f.state = FISH_STATE.ESCAPING;
    w.bite = null;
    w.message = `${f.kind.name} got away`;
    return;
  }
  if (w.tension > 100) {
    f.state = FISH_STATE.ESCAPING;
    w.bite = null;
    w.message = `Line snapped on the ${f.kind.name}`;
    return;
  }
  if (reel && w.hook.depth < 40) {
    f.state = FISH_STATE.HOOKED;
    w.caught.push(f.kind);
    w.money += f.kind.value;
    w.log.unshift({ name: f.kind.name, value: f.kind.value, day: w.day });
    w.bite = null;
    w.message = `${f.kind.name} +${f.kind.value}`;
  }
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.hook.active = true;
  w.hook.depth = 0;
  w.bite = null;
  w.message = '';
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') w.rod = item;
  else w.bait = item;
  return true;
}

export function dayWorth(w) {
  return w.caught.reduce((s, k) => s + k.value, 0);
}
