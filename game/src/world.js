import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#5a8fbf', size: 24 },
  { name: 'Catfish', value: 15, color: '#8a7a5a', size: 34 },
  { name: 'Gar', value: 25, color: '#6a8f6a', size: 42 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    time: 0,
    cast: false,
    hookY: ROD.tipY,
    fish: [],
    caught: [],
    earned: 0,
    rod: SHOP.rod,
    log: [],
    random,
  };
  return w;
}

export function startDay(w) {
  w.time = 0;
  w.cast = false;
  w.hookY = ROD.tipY;
  w.fish = [];
  w.state = STATE_PLAY;
}

export function step(w, action, dt) {
  if (w.state === STATE_TITLE) {
    if (action & ACTION_START) { startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (action & ACTION_RESTART) {
      Object.assign(w, createWorld(w.random ? 1 : 1));
      startDay(w);
    }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (action & ACTION_SHOP) w.state = STATE_PLAY;
    if (action & ACTION_UPGRADE) buy(w, 'rod2');
    return;
  }

  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_OVER;
    return;
  }

  if ((action & ACTION_CAST) && !w.cast && w.bait > 0) {
    w.cast = true;
    w.hookY = ROD.tipY;
    w.bait -= 1;
    spawnFish(w);
  }

  if (w.cast) {
    if (action & ACTION_REEL) {
      w.hookY -= PLAYER.lineSpeed * dt;
      if (w.hookY <= ROD.tipY) {
        w.cast = false;
        landFish(w);
      }
    } else {
      w.hookY += 30 * dt;
      if (w.hookY > FIELD_H) w.hookY = FIELD_H;
    }
  }

  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.y += Math.sin(w.time * 2 + f.x) * 0.3;
      if (w.cast && Math.abs(f.x - PLAYER.x) < 30 && Math.abs(f.y - w.hookY) < 30) {
        f.state = FISH_STATE.BITING;
        f.bite = FISH.biteWindow;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.bite -= dt;
      if (f.bite <= 0) f.state = FISH_STATE.ESCAPING;
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x = PLAYER.x;
      f.y = w.hookY;
    } else if (f.state === FISH_STATE.ESCAPING) {
      f.y += FISH.escapeSpeed * dt;
      f.x += (f.x < PLAYER.x ? -1 : 1) * 40 * dt;
      if (f.y > FIELD_H + 60) f.state = FISH_STATE.IDLE;
    }
  }
}

const FIELD_H = 720;

function spawnFish(w) {
  for (let i = 0; i < 3; i++) {
    const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      x: PLAYER.x + (w.random() - 0.5) * 400,
      y: 200 + w.random() * 400,
      size: kind.size,
      color: kind.color,
      value: kind.value,
      state: FISH_STATE.IDLE,
      bite: 0,
    });
  }
}

function landFish(w) {
  let best = null;
  for (const f of w.fish) {
    if (f.state === FISH_STATE.BITING && (!best || f.value > best.value)) best = f;
  }
  if (best) {
    best.state = FISH_STATE.HOOKED;
    w.caught.push(best);
    w.earned += best.value;
    w.log.push(`Day ${w.day}: caught ${best.value}$`);
  }
}

export function buy(w, key) {
  const it = SHOP[key];
  if (!it || w.money < it.price) return false;
  w.money -= it.price;
  if (key.startsWith('rod')) w.rod = it;
  else w.bait += it.count;
  return true;
}

export function dayWorth(w) {
  return w.earned;
}
