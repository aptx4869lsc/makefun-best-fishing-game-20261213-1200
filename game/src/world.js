import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a76a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8f4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6f5a', size: 36 },
  { name: 'Gar', value: 22, color: '#6f8f7a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, caught: 0,
    cast: false, hookY: ROD.tipY + 40, fish: [], biteTimer: 0, hooked: null,
    escapeTimer: 0, message: '', shopTab: 'rod', rod: SHOP.rod, bait: SHOP[START_BAIT],
    dayWorth: 0, totalWorth: 0, random,
  };
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.hookY = ROD.tipY + 40;
  w.fish = [];
  w.biteTimer = 0;
  w.hooked = null;
  w.escapeTimer = 0;
  w.message = 'Day ' + w.day + ' — cast with Space';
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.pressed('start')) { w.day = 1; w.money = START_MONEY; w.totalWorth = 0; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.pressed('restart')) { w.state = STATE_TITLE; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.pressed('shop')) { w.state = STATE_PLAY; w.message = 'Back to the water'; }
    return;
  }
  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }
  if (input.pressed('shop')) { w.state = STATE_SHOP; return; }
  if (!w.cast) {
    if (input.pressed('cast')) {
      w.cast = true;
      w.hookY = ROD.tipY + 40;
      w.biteTimer = 0.6 + w.random() * 2.4;
      w.message = 'Line in the water';
    }
    return;
  }
  if (w.hooked) {
    const f = w.hooked;
    const pull = (FISH.pullBase + f.pull) * (w.rod.pullMul || 1);
    if (input.down('reel')) {
      w.hookY -= pull * dt;
      f.struggle += dt;
      if (f.struggle > 0.4) { f.struggle = 0; f.pull = FISH.pullSpread * w.random(); }
    } else {
      w.hookY += 40 * dt;
    }
    if (w.hookY <= ROD.tipY + 6) { catchFish(w, f); }
    if (w.hookY > FIELD_H - 20) { w.hookY = FIELD_H - 20; }
    return;
  }
  if (w.escapeTimer > 0) {
    w.escapeTimer -= dt;
    if (w.escapeTimer <= 0) { w.hooked = null; w.message = 'It got off the hook'; }
    return;
  }
  w.hookY += PLAYER.lineSpeed * dt * 0.35;
  if (w.hookY > FIELD_H - 30) w.hookY = FIELD_H - 30;
  w.biteTimer -= dt;
  if (w.biteTimer <= 0) {
    spawnFish(w);
    w.biteTimer = 1.2 + w.random() * 2.6;
  }
  for (const f of w.fish) {
    if (f.state !== FISH_STATE.IDLE) continue;
    f.y += Math.sin(w.time * 2 + f.phase) * 8 * dt;
    const dist = Math.abs(f.y - w.hookY);
    if (dist < f.size + 6) {
      f.state = FISH_STATE.BITING;
      f.bite = FISH.biteWindow * (w.bait ? (w.bait.biteMul || 1) : 1);
      w.message = 'Bite! Reel with R';
    }
  }
  for (const f of w.fish) {
    if (f.state !== FISH_STATE.BITING) continue;
    f.bite -= dt;
    if (input.pressed('reel') || input.down('reel')) {
      f.state = FISH_STATE.HOOKED;
      w.hooked = f;
      w.message = 'Hooked — keep reeling';
    } else if (f.bite <= 0) {
      f.state = FISH_STATE.ESCAPING;
      w.message = 'Too slow — it spat the hook';
    }
  }
  w.fish = w.fish.filter((f) => f.state !== FISH_STATE.ESCAPING || (f.escape = (f.escape || 0) + dt) < 0.8);
}

const FIELD_H = 800;

function spawnFish(w) {
  if (w.fish.length >= FISH.maxOnLine) return;
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = FISH.minSize + w.random() * (kind.size - FISH.minSize);
  w.fish.push({
    kind, size, value: kind.value, color: kind.color,
    y: 200 + w.random() * (FIELD_H - 260),
    state: FISH_STATE.IDLE, phase: w.random() * 6.28,
    pull: FISH.pullBase + w.random() * FISH.pullSpread,
    struggle: 0, escape: 0,
  });
}

function catchFish(w, f) {
  w.money += f.value;
  w.caught += 1;
  w.totalWorth += f.value;
  w.dayWorth += f.value;
  w.fish = w.fish.filter((x) => x !== f);
  w.hooked = null;
  w.cast = false;
  w.hookY = ROD.tipY + 40;
  w.message = 'Caught a ' + f.kind.name + ' (+' + f.value + ')';
}

function endDay(w) {
  w.dayWorth = w.dayWorth || 0;
  w.money -= DOCK_FEE;
  w.message = 'Day ' + w.day + ' worth ' + w.dayWorth + ' coins';
  if (w.day >= MAX_DAY) { w.state = STATE_OVER; w.message = 'Trip over. Total worth ' + w.totalWorth; return; }
  w.state = STATE_SHOP;
}

export function buy(w, key) {
  const item = SHOP[key];
  if (!item || w.money < item.price) { w.message = 'Not enough coins'; return false; }
  w.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') w.rod = SHOP[key];
  else w.bait = SHOP[key];
  w.message = 'Bought ' + item.name;
  return true;
}

export function dayWorth(w) { return w.dayWorth || 0; }
export function nextDay(w) { w.day += 1; w.dayWorth = 0; startDay(w); }
