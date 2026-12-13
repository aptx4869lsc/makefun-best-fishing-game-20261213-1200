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
  { name: 'Bass', value: 9, color: '#4f7a5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 36 },
  { name: 'Gar', value: 22, color: '#8fbfae', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, total: 0,
    rod: 'rod', bait: START_BAIT, line: 'line', fish: [], log: [],
    hookY: ROD.tipY + 40, cast: false, bite: null, biteT: 0, caught: 0,
    dayWorth: 0, over: false, random,
  };
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.bite = null;
  w.fish = [];
  w.dayWorth = 0;
  w.over = false;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = FISH.minSize + w.random() * (FISH.maxSize - FISH.minSize);
  w.fish.push({
    kind, size,
    x: 120 + w.random() * (FIELD.width - 240),
    y: FIELD.waterY + 60 + w.random() * (FIELD.height - FIELD.waterY - 140),
    vx: (w.random() - 0.5) * 60,
    state: FISH_STATE.IDLE,
    biteT: 0, pull: 0, value: Math.round(kind.value * (size / 20)),
  });
}

export function step(w, input) {
  if (w.state === STATE_TITLE) {
    if (input.start) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.restart) { w.state = STATE_TITLE; w.day = 1; w.money = START_MONEY; w.total = 0; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.upgrade) buy(w, w.pending);
    return;
  }
  w.time += STEP;
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_SHOP;
    w.pending = null;
    return;
  }
  if (w.fish.length < FISH.maxOnLine && w.random() < 0.03) spawnFish(w);
  for (const f of w.fish) {
    f.x += f.vx * STEP;
    if (f.x < 80 || f.x > FIELD.width - 80) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && w.cast && Math.abs(f.x - ROD.tipX) < 90 && f.y > w.hookY) {
      if (w.random() < 0.02 * SHOP[w.bait].biteMul) { f.state = FISH_STATE.BITING; w.bite = f; w.biteT = FISH.biteWindow; }
    }
  }
  if (w.bite) {
    w.biteT -= STEP;
    if (w.biteT <= 0) { w.bite.state = FISH_STATE.ESCAPING; w.bite = null; }
  }
  if (input.cast && !w.cast) {
    w.cast = true;
    w.hookY = ROD.tipY + 40;
  }
  if (w.cast) {
    if (input.reel) w.hookY -= PLAYER.lineSpeed * STEP;
    else w.hookY += 30 * STEP;
    w.hookY = Math.max(ROD.tipY + 20, Math.min(FIELD.height - 40, w.hookY));
    if (w.bite && input.reel) {
      w.bite.state = FISH_STATE.HOOKED;
      w.hookY -= 10;
    }
    if (w.bite && w.bite.state === FISH_STATE.HOOKED) {
      w.bite.pull += (w.random() - 0.5) * FISH.pullSpread * STEP;
      w.bite.pull = Math.max(-FISH.pullBase * 3, Math.min(FISH.pullBase * 3, w.bite.pull));
      if (Math.abs(w.bite.pull) > FISH.pullBase * SHOP[w.line].strength * 2) {
        w.bite.state = FISH_STATE.ESCAPING;
        w.bite = null;
      }
    }
    if (!w.bite && w.hookY <= ROD.tipY + 30) {
      w.cast = false;
      for (const f of w.fish) {
        if (f.state === FISH_STATE.HOOKED) {
          w.money += f.value;
          w.total += f.value;
          w.dayWorth += f.value;
          w.caught++;
          w.log.unshift(`${f.kind.name} for ${f.value}`);
          f.state = FISH_STATE.IDLE;
          f.y = FIELD.height - 60;
        }
      }
    }
  }
  w.fish = w.fish.filter((f) => f.state !== FISH_STATE.ESCAPING || (f.y < FIELD.height - 30));
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return;
  w.money -= item.price;
  if (key.startsWith('rod')) w.rod = key;
  else if (key.startsWith('bait')) w.bait = key;
  else if (key.startsWith('line')) w.line = key;
  w.pending = null;
}

export function dayWorth(w) { return w.dayWorth; }
