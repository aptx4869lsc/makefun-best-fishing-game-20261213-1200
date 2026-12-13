import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8f5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 22, color: '#6a8f7a', size: 42 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    caught: 0,
    timeLeft: DAY_SECONDS,
    cast: false,
    hook: { x: ROD.tipX, y: ROD.tipY + 40 },
    fish: [],
    shopItems: [],
    rodLevel: 0,
    baitLevel: 0,
    random: createRandom(seed),
  };
}

export function startDay(w) {
  w.timeLeft = DAY_SECONDS;
  w.cast = false;
  w.fish = [];
  for (let i = 0; i < 6; i++) {
    const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      name: kind.name, value: kind.value, color: kind.color, size: kind.size,
      x: 200 + w.random() * 880, y: 200 + w.random() * 400,
      state: FISH_STATE.IDLE, vx: 0, vy: 0, biteTimer: 0,
    });
  }
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.justPressed(16)) { w.state = STATE_PLAY; startDay(w); }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.justPressed(4)) w.state = STATE_PLAY;
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.justPressed(32)) {
      const seed = (w.random() * 1e9) | 0;
      Object.assign(w, createWorld(seed));
      w.state = STATE_PLAY;
      startDay(w);
    }
    return;
  }
  w.timeLeft -= dt;
  if (w.timeLeft <= 0) {
    if (w.day >= MAX_DAY) { w.state = STATE_OVER; }
    else { w.state = STATE_SHOP; w.day++; }
    return;
  }
  if (input.justPressed(1) && !w.cast) {
    w.cast = true;
    w.hook.x = ROD.tipX;
    w.hook.y = ROD.tipY + 60;
  }
  if (w.cast) {
    w.hook.y += 180 * dt;
    if (w.hook.y > FIELD.height - 40) w.hook.y = FIELD.height - 40;
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const dx = f.x - w.hook.x, dy = f.y - w.hook.y;
      if (dx * dx + dy * dy < (f.size + 12) * (f.size + 12)) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = 1.1;
      }
    }
    if (input.justPressed(2)) {
      const hooked = w.fish.find((f) => f.state === FISH_STATE.BITING);
      if (hooked) {
        hooked.state = FISH_STATE.HOOKED;
        w.caught++;
        w.money += hooked.value;
        w.cast = false;
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.x += (f.x < 640 ? -1 : 1) * 120 * dt;
      f.y += 40 * dt;
      if (f.y > FIELD.height - 30) f.state = FISH_STATE.IDLE;
    }
  }
}

export function buy(w, item) {
  if (w.money >= item.price) {
    w.money -= item.price;
    return true;
  }
  return false;
}

export function dayWorth(w) {
  return w.caught * 5 + w.money;
}

export function nextDay(w) {
  w.day++;
  w.money -= DOCK_FEE;
  startDay(w);
}
