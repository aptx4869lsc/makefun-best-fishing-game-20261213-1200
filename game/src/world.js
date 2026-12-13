import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#d5a76b', size: 24 },
  { name: 'Catfish', value: 15, color: '#a76bd5', size: 34 },
  { name: 'Gar', value: 30, color: '#6bd5a7', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    cash: START_MONEY,
    caught: 0,
    time: 0,
    cast: false,
    hookY: FIELD.waterY + 200,
    fish: [],
    owned: { rod: true, bait: true },
    rod: SHOP.rod,
    bait: SHOP.bait,
    random,
  };
  return w;
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.hookY = FIELD.waterY + 200;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w);
  w.state = STATE_PLAY;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    x: PLAYER.x + (w.random() - 0.5) * 500,
    y: FIELD.waterY + 40 + w.random() * 400,
    size: kind.size,
    color: kind.color,
    value: kind.value,
    state: FISH_STATE.IDLE,
    vx: (w.random() - 0.5) * 40,
  });
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE && actions & 16) { startDay(w); return; }
  if (w.state === STATE_OVER && actions & 32) { w.state = STATE_TITLE; return; }
  if (w.state === STATE_SHOP && actions & 4) { w.state = STATE_PLAY; return; }
  if (w.state === STATE_PLAY && actions & 8) { w.state = STATE_SHOP; return; }
  if (w.state !== STATE_PLAY) return;

  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.cash -= DOCK_FEE;
    if (w.cash < 0 || w.day >= MAX_DAY) { w.state = STATE_OVER; return; }
    w.day++;
    startDay(w);
    return;
  }

  if (actions & 1 && !w.cast) {
    w.cast = true;
    w.hookY = FIELD.waterY + 40;
  }
  if (w.cast) {
    if (actions & 2) w.hookY -= PLAYER.lineSpeed * dt;
    else w.hookY += PLAYER.lineSpeed * 0.4 * dt;
    w.hookY = Math.max(FIELD.waterY + 20, Math.min(FIELD.height - 20, w.hookY));

    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - PLAYER.x) < 30 && Math.abs(f.y - w.hookY) < 30) {
        f.state = FISH_STATE.HOOKED;
        w.caught++;
        w.cash += f.value;
        spawnFish(w);
      }
    }
  }

  for (const f of w.fish) {
    f.x += f.vx * dt;
    if (f.x < PLAYER.x - 600 || f.x > PLAYER.x + 600) f.vx = -f.vx;
  }
}

export function buy(w, key) {
  const s = SHOP[key];
  if (!s || w.owned[key] || w.cash < s.price) return false;
  w.cash -= s.price;
  w.owned[key] = true;
  if (key.startsWith('rod')) w.rod = s;
  else w.bait = s;
  return true;
}

export function dayWorth(w) {
  return w.caught * 5 - w.day * DOCK_FEE;
}
