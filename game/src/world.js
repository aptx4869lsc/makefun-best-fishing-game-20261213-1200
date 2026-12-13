import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#4f7d5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#6b5a4a', size: 34 },
  { name: 'Gar', value: 22, color: '#8a9a5b', size: 40 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: DAY_SECONDS,
    money: START_MONEY,
    caught: 0,
    rod: 'rod',
    bait: START_BAIT,
    cast: false,
    hookX: ROD.tipX + 30,
    hookY: ROD.tipY,
    hooked: null,
    fish: [],
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = kind.size + w.random() * 8;
  w.fish.push({
    x: 120 + w.random() * 1040,
    y: 200 + w.random() * 460,
    size,
    color: kind.color,
    state: FISH_STATE.IDLE,
    vx: (w.random() - 0.5) * 40,
    vy: (w.random() - 0.5) * 20,
    kind: FISH_KINDS.indexOf(kind),
    value: kind.value,
  });
}

export function startDay(w) {
  w.day += 1;
  w.time = DAY_SECONDS;
  w.cast = false;
  w.hooked = null;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w);
}

export function buy(w) {
  if (w.rod === 'rod' && w.money >= 40) { w.money -= 40; w.rod = 'rod2'; }
  else if (w.rod === 'rod2' && w.money >= 120) { w.money -= 120; w.rod = 'rod3'; }
  else if (w.bait === 'bait' && w.money >= 15) { w.money -= 15; w.bait = 'bait2'; }
  else if (w.bait === 'bait2' && w.money >= 45) { w.money -= 45; w.bait = 'bait3'; }
}

export function dayWorth(w) {
  return w.fish.reduce((s, f) => s + (f.state === FISH_STATE.IDLE ? 0 : f.value), 0) + w.money;
}

export function step(w, actions, dt) {
  if (w.state === STATE_TITLE) {
    if (actions.has(16)) { w.state = STATE_PLAY; w.time = DAY_SECONDS; }
    return;
  }
  if (w.state === STATE_OVER) {
    if (actions.has(32)) { w.state = STATE_TITLE; w.day = 1; w.money = START_MONEY; w.caught = 0; }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (actions.has(4)) w.state = STATE_PLAY;
    if (actions.has(8)) buy(w);
    return;
  }

  w.time -= dt;
  if (w.time <= 0) {
    w.state = STATE_OVER;
    w.money -= DOCK_FEE;
    return;
  }

  if (actions.has(4)) { w.state = STATE_SHOP; return; }

  if (actions.has(1) && !w.cast) {
    w.cast = true;
    w.hookX = 200 + w.random() * 880;
    w.hookY = 220 + w.random() * 400;
    w.hooked = null;
  }

  if (w.cast && !w.hooked) {
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.IDLE) continue;
      const d = Math.hypot(f.x - w.hookX, f.y - w.hookY);
      if (d < f.size + 14) {
        f.state = FISH_STATE.BITING;
        f.bite = 1.1;
      }
    }
    for (const f of w.fish) {
      if (f.state !== FISH_STATE.BITING) continue;
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.IDLE;
      if (actions.has(2)) { f.state = FISH_STATE.HOOKED; w.hooked = f; }
    }
  }

  if (w.hooked) {
    const f = w.hooked;
    const pullMul = SHOP[w.rod].pullMul;
    f.x += (w.hookX - f.x) * 0.2;
    f.y += (w.hookY - f.y) * 0.2;
    if (actions.has(2)) {
      w.hookY -= 260 * pullMul * dt;
      w.hookX += Math.sin(performance.now() / 90) * 40 * dt;
    } else {
      w.hookY += 30 * dt;
    }
    if (w.hookY < ROD.tipY + 20) {
      w.money += f.value;
      w.caught += 1;
      f.state = FISH_STATE.IDLE;
      f.x = 120 + w.random() * 1040;
      f.y = 200 + w.random() * 460;
      w.hooked = null;
      w.cast = false;
    }
    if (w.random() < 0.002 * dt * 60) {
      f.state = FISH_STATE.ESCAPING;
      w.hooked = null;
      w.cast = false;
    }
  }

  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 80 || f.x > 1200) f.vx *= -1;
      if (f.y < 180 || f.y > 680) f.vy *= -1;
    }
  }
}
