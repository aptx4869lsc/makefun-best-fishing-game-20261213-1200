import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9b44a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5a', size: 38 },
  { name: 'Gar', value: 22, color: '#6e8f7a', size: 44 },
];

const BAIT_KEYS = { worm: 'bait', cricket: 'bait2', minnow: 'bait3' };
const ROD_KEYS = ['rod', 'rod2', 'rod3'];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, debt: 0,
    rod: SHOP.rod, bait: SHOP.bait, baitKey: START_BAIT,
    fish: [], hooked: null, line: 0, cast: false, biteTimer: 0,
    dayWorth: 0, totalWorth: 0, log: [], random,
  };
  return w;
}

export function step(w, input, dt) {
  w.time += dt;
  if (w.state === STATE_TITLE) {
    if (input.anyPressed(START)) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.anyPressed(START) || input.anyPressed(new Set(['KeyN']))) startDay(w);
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.wasPressed('KeyB') || input.wasPressed('Escape')) w.state = STATE_PLAY;
    handleShop(w, input);
    return;
  }
  if (input.anyPressed(new Set(['KeyB']))) { w.state = STATE_SHOP; return; }
  if (input.anyPressed(new Set(['KeyU']))) { tryUpgrade(w); return; }
  if (!w.cast) {
    if (input.anyPressed(new Set(['Space', 'KeyC']))) cast(w);
  } else if (w.hooked) {
    reel(w, input, dt);
  } else {
    if (input.anyPressed(new Set(['KeyR', 'ArrowUp', 'KeyW', 'Space']))) reelIn(w, dt);
  }
  updateFish(w, dt);
  if (w.time >= DAY_SECONDS) endDay(w);
}

function cast(w) {
  w.cast = true;
  w.line = 0;
  w.biteTimer = 0.4 + w.random() * 1.6;
  w.hooked = null;
}

function reelIn(w, dt) {
  w.line = Math.min(1, w.line + (PLAYER.lineSpeed * dt) / 600);
  if (w.line >= 1) { w.cast = false; w.line = 0; }
}

function reel(w, input, dt) {
  const f = w.hooked;
  const pull = FISH.pullBase + f.size * FISH.pullSpread / FISH.maxSize;
  const gain = (PLAYER.lineSpeed * (input.mouse.down ? 1.6 : 1)) / 600;
  w.line += (gain - pull * 0.012) * dt * 60 * 0.02;
  if (w.line >= 1) catchFish(w);
  if (w.line <= 0) { w.line = 0; w.cast = false; w.hooked = null; }
}

function catchFish(w) {
  const f = w.hooked;
  w.money += f.value;
  w.dayWorth += f.value;
  w.totalWorth += f.value;
  w.log.unshift(`Day ${w.day}: caught ${f.name} for $${f.value}`);
  if (w.log.length > 12) w.log.pop();
  w.cast = false;
  w.line = 0;
  w.hooked = null;
}

function updateFish(w, dt) {
  if (!w.cast) return;
  if (!w.hooked) {
    w.biteTimer -= dt;
    if (w.biteTimer <= 0) {
      const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
      const size = FISH.minSize + w.random() * (FISH.maxSize - FISH.minSize);
      w.hooked = { name: kind.name, value: kind.value, color: kind.color, size, state: FISH_STATE.BITING, timer: FISH.biteWindow };
    }
  } else if (w.hooked.state === FISH_STATE.BITING) {
    w.hooked.timer -= dt;
    if (w.hooked.timer <= 0) {
      w.hooked.state = FISH_STATE.ESCAPING;
      w.hooked.escape = 0;
      w.cast = false;
      w.line = 0;
    }
  }
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.day += 1;
  if (w.day > MAX_DAY) { w.day = 1; }
  w.dayWorth = 0;
  w.cast = false;
  w.line = 0;
  w.hooked = null;
  w.fish = [];
}

export function endDay(w) {
  w.debt += DOCK_FEE;
  w.money -= DOCK_FEE;
  w.state = STATE_OVER;
}

export function dayWorth(w) { return w.dayWorth; }

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) return false;
  w.money -= item.price;
  if (key === 'bait' || key === 'bait2' || key === 'bait3') {
    w.bait = item;
    w.baitKey = key === 'bait' ? 'worm' : key === 'bait2' ? 'cricket' : 'minnow';
  } else {
    w.rod = item;
  }
  return true;
}

function handleShop(w, input) {
  const items = ['bait', 'bait2', 'bait3', 'rod2', 'rod3'];
  for (let i = 0; i < items.length; i++) {
    const y = 200 + i * 60;
    if (input.mouse.clicked && input.mouse.x > 340 && input.mouse.x < 940 && input.mouse.y > y && input.mouse.y < y + 44) {
      buy(w, items[i]);
    }
  }
}

function tryUpgrade(w) {
  const next = ROD_KEYS[Math.min(ROD_KEYS.indexOf(w.rod === SHOP.bait ? 'rod' : w.rod === SHOP.bait2 ? 'rod' : w.rod === SHOP.bait3 ? 'rod' : 'rod') + 1)];
  if (next) buy(w, next);
}
