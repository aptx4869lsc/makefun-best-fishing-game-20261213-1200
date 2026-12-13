import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d9b26a', size: 20 },
  { name: 'Bass', value: 9, color: '#5a7d4a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a6d4f', size: 34 },
  { name: 'Gar', value: 22, color: '#6f8f86', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE, time: 0, day: 1, money: START_MONEY, rod: 'rod', bait: START_BAIT,
    cast: false, hookY: ROD.tipY, lineEndY: ROD.tipY, caught: [], bite: null,
    fish: [], message: '', dayWorth: 0, totalCaught: 0, totalValue: 0, over: false,
    random,
  };
  for (let i = 0; i < 14; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = kind.size + w.random() * 8;
  w.fish.push({
    kind, size, x: 80 + w.random() * (FIELD_W - 160),
    y: 200 + w.random() * 380, vx: (w.random() - 0.5) * 60,
    state: FISH_STATE.IDLE, biteT: 0, pull: 0, value: 0,
  });
}

const FIELD_W = 1280;

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.cast = false;
  w.hookY = ROD.tipY;
  w.lineEndY = ROD.tipY;
  w.caught = [];
  w.dayWorth = 0;
  w.bite = null;
  w.fish = [];
  for (let i = 0; i < 14; i++) spawnFish(w);
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.wasPressed('Enter')) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.wasPressed('KeyN')) { w.state = STATE_TITLE; w.day = 1; w.money = START_MONEY; w.totalCaught = 0; w.totalValue = 0; }
    return;
  }
  if (input.wasPressed('KeyB') && !w.cast) { w.state = STATE_SHOP; return; }
  if (w.state === STATE_SHOP) {
    if (input.wasPressed('KeyU')) buy(w);
    if (input.wasPressed('KeyB')) w.state = STATE_PLAY;
    return;
  }

  w.time += dt;
  if (input.wasPressed('Space') && !w.cast) {
    w.cast = true;
    w.hookY = ROD.tipY;
    w.bite = null;
  }
  if (w.cast) {
    const reel = input.isDown('KeyR') || input.isDown('ArrowUp') || input.isDown('KeyW');
    const speed = PLAYER.lineSpeed * SHOP[w.rod].pullMul;
    if (reel) w.hookY -= speed * dt;
    else w.hookY += speed * dt * 0.55;
    if (w.hookY < ROD.tipY) w.hookY = ROD.tipY;
    if (w.hookY > 660) w.hookY = 660;
    w.lineEndY = w.hookY;

    if (w.bite && w.bite.state === FISH_STATE.BITING) {
      w.bite.biteT += dt;
      if (w.bite.biteT > FISH.biteWindow) { w.bite.state = FISH_STATE.ESCAPING; w.bite = null; }
    }
    if (w.bite && w.bite.state === FISH_STATE.HOOKED) {
      w.bite.pull = FISH.pullBase + w.bite.kind.size * FISH.pullSpread / 10;
      if (reel) w.hookY -= w.bite.pull * dt * 0.35;
      if (w.hookY <= ROD.tipY + 6) {
        w.caught.push(w.bite);
        w.money += w.bite.value;
        w.dayWorth += w.bite.value;
        w.totalCaught++;
        w.totalValue += w.bite.value;
        w.bite = null;
        w.cast = false;
        w.hookY = ROD.tipY;
        w.lineEndY = ROD.tipY;
      }
    }
  }

  for (const f of w.fish) {
    f.x += f.vx * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.state === FISH_STATE.IDLE && w.cast && !w.bite) {
      const dx = f.x - ROD.tipX;
      const dy = f.y - w.hookY;
      if (dx * dx + dy * dy < (f.size + 18) * (f.size + 18)) {
        f.state = FISH_STATE.BITING;
        f.biteT = 0;
        w.bite = f;
      }
    }
    if (f.state === FISH_STATE.BITING && input.isDown('KeyR')) {
      f.state = FISH_STATE.HOOKED;
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += 120 * dt;
      if (f.y > 700) { f.state = FISH_STATE.IDLE; f.y = 200 + w.random() * 380; }
    }
  }

  if (w.time >= DAY_SECONDS) endDay(w);
}

function endDay(w) {
  w.dayWorth = w.caught.reduce((s, f) => s + f.value, 0);
  w.money -= DOCK_FEE;
  if (w.day >= MAX_DAY || w.money < 0) {
    w.state = STATE_OVER;
    w.over = true;
  } else {
    w.state = STATE_SHOP;
  }
}

export function buy(w) {
  const rod = SHOP[w.rod];
  const nextRod = SHOP.rod3;
  if (w.rod !== 'rod3' && w.money >= nextRod.price) {
    w.rod = 'rod3';
    w.money -= nextRod.price;
    w.message = 'Bought ' + nextRod.name;
    return;
  }
  const bait = SHOP[w.bait];
  const nextBait = SHOP.bait3;
  if (w.bait !== 'bait3' && w.money >= nextBait.price) {
    w.bait = 'bait3';
    w.money -= nextBait.price;
    w.message = 'Bought ' + nextBait.name;
    return;
  }
  w.message = 'Nothing to buy';
}

export function dayWorth(w) { return w.dayWorth; }
export function nextDay(w) { w.day++; startDay(w); }
