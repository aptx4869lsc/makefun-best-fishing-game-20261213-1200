import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5d8aa8', size: 24 },
  { name: 'Catfish', value: 14, color: '#6b7a8f', size: 34 },
  { name: 'Gar', value: 22, color: '#8fa69b', size: 40 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    day: 1,
    cash: START_MONEY,
    debt: 60,
    rod: 'rod',
    bait: START_BAIT,
    timeLeft: DAY_SECONDS,
    cast: false,
    hookY: 0,
    fish: [],
    hooked: null,
    caught: 0,
    logValue: 0,
    paid: 0,
    log: [],
    rng: createRandom(seed),
  };
}

export function startDay(w) {
  w.timeLeft = DAY_SECONDS;
  w.cast = false;
  w.hookY = 0;
  w.hooked = null;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w);
  w.state = STATE_PLAY;
  w.log.push(`Day ${w.day} begins. Dock fee $${DOCK_FEE} owed.`);
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.rng() * FISH_KINDS.length)];
  w.fish.push({
    kind, x: 120 + w.rng() * 1040, y: 200 + w.rng() * 400,
    size: kind.size, color: kind.color, value: kind.value,
    state: FISH_STATE.IDLE, dir: w.rng() > 0.5 ? 1 : -1, bite: 0,
  });
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.isPressed('Enter')) { w.day = 1; w.cash = START_MONEY; w.debt = 60; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.isPressed('KeyN')) { w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.isPressed('KeyU')) buy(w, w.rod === 'rod' ? 'rod2' : 'bait2');
    if (input.isPressed('KeyB')) w.state = STATE_PLAY;
    return;
  }
  w.timeLeft -= dt;
  if (w.timeLeft <= 0) { endDay(w); return; }
  if (input.isPressed('Space') && !w.cast) { w.cast = true; w.hookY = ROD.tipY; w.log.push('Cast.'); }
  if (w.cast) {
    w.hookY += FISH.lineSpeed * dt;
    if (w.hookY > FIELD_H - 40) w.hookY = FIELD_H - 40;
    if (input.isPressed('KeyR')) w.hookY -= FISH.lineSpeed * 1.2 * dt;
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - ROD.tipX) < 30 && Math.abs(f.y - w.hookY) < 24) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    }
    if (w.hooked) {
      const h = w.hooked;
      h.x += (ROD.tipX - h.x) * 0.06;
      h.y += (ROD.tipY - h.y) * 0.06;
      if (Math.abs(h.x - ROD.tipX) < 6 && Math.abs(h.y - ROD.tipY) < 6) {
        w.caught += 1;
        w.logValue += h.value;
        w.log.push(`Caught a ${h.kind.name} ($${h.value}).`);
        w.fish = w.fish.filter((f) => f !== h);
        w.hooked = null;
        w.cast = false;
        w.hookY = 0;
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) { f.x += f.dir * 30 * dt; if (f.x < 80 || f.x > 1200) f.dir *= -1; }
    if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    }
    if (f.state === FISH_STATE.ESCAPING) { f.y += 40 * dt; if (f.y > 680) f.state = FISH_STATE.IDLE; }
  }
  if (input.isPressed('KeyB')) w.state = STATE_SHOP;
}

const FIELD_H = 720;

function endDay(w) {
  w.cash += w.logValue - DOCK_FEE;
  w.paid += DOCK_FEE;
  w.log.push(`Day ${w.day} log: $${w.logValue}. Fee paid. Cash $${w.cash}.`);
  if (w.cash < 0) { w.state = STATE_OVER; return; }
  if (w.day >= MAX_DAY) { w.state = STATE_OVER; return; }
  w.day += 1;
  w.logValue = 0;
  startDay(w);
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.cash < item.price) { w.log.push('No cash for that.'); return; }
  w.cash -= item.price;
  if (key.startsWith('rod')) w.rod = key; else w.bait = key;
  w.log.push(`Bought ${item.name}.`);
}

export function dayWorth(w) { return w.logValue; }
export function nextDay(w) { endDay(w); }
