import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d5a2', size: 20 },
  { name: 'Perch', value: 8, color: '#e0c060', size: 24 },
  { name: 'Bass', value: 14, color: '#5a7d4a', size: 32 },
  { name: 'Catfish', value: 22, color: '#6b5a4a', size: 40 },
  { name: 'Gar', value: 34, color: '#8a9a6a', size: 46 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: SHOP.rod,
    baitKind: SHOP.bait,
    caught: [],
    dayCaught: [],
    dayEarned: 0,
    totalEarned: 0,
    hook: { x: ROD.tipX, y: ROD.tipY + 40, cast: false, depth: 0 },
    fish: [],
    bite: null,
    tension: 0,
    message: '',
    random,
  };
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.dayCaught = [];
  w.dayEarned = 0;
  w.hook.cast = false;
  w.hook.x = ROD.tipX;
  w.hook.y = ROD.tipY + 40;
  w.hook.depth = 0;
  w.fish = [];
  w.bite = null;
  w.tension = 0;
  w.message = 'Day ' + w.day + ' — cast with Space';
}

export function nextDay(w) {
  w.money += w.dayEarned - DOCK_FEE;
  w.totalEarned += w.dayEarned;
  w.day += 1;
  if (w.day > MAX_DAY) {
    w.state = STATE_OVER;
    w.message = 'Vacation over. You earned ' + w.totalEarned + ' coins.';
    return;
  }
  startDay(w);
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.tap('start')) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.tap('restart')) {
      w.money = START_MONEY;
      w.bait = START_BAIT;
      w.rod = SHOP.rod;
      w.baitKind = SHOP.bait;
      w.day = 1;
      w.totalEarned = 0;
      startDay(w);
    }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input.tap('upgrade')) tryUpgrade(w);
    if (input.tap('shop')) w.state = STATE_PLAY;
    return;
  }

  w.time += dt;
  if (w.time >= DAY_SECONDS) { nextDay(w); return; }

  if (input.tap('shop')) { w.state = STATE_SHOP; return; }

  if (!w.hook.cast) {
    if (input.tap('cast') && w.bait > 0) {
      w.hook.cast = true;
      w.hook.x = ROD.tipX;
      w.hook.y = ROD.tipY + 40;
      w.hook.depth = 0;
      w.bait -= 1;
      w.message = 'Casting…';
    }
    return;
  }

  if (input.down('reel')) w.hook.depth -= PLAYER.lineSpeed * dt;
  else w.hook.depth += 40 * dt;
  w.hook.depth = Math.max(0, Math.min(w.hook.depth, FIELD.height - ROD.tipY - 20));
  w.hook.y = ROD.tipY + 40 + w.hook.depth;

  if (!w.bite) {
    if (w.random() < 0.02 * w.baitKind.biteMul) {
      const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
      w.bite = { kind, timer: FISH.biteWindow, state: FISH_STATE.BITING };
      w.message = 'A ' + kind.name + ' is biting!';
    }
  } else {
    const b = w.bite;
    b.timer -= dt;
    if (b.state === FISH_STATE.BITING) {
      if (input.tap('cast')) {
        b.state = FISH_STATE.HOOKED;
        w.tension = 0;
        w.message = 'Hooked! Reel with R!';
      } else if (b.timer <= 0) {
        w.bite = null;
        w.message = 'It got away.';
      }
    } else if (b.state === FISH_STATE.HOOKED) {
      const pull = FISH.pullBase + w.random() * FISH.pullSpread;
      if (input.down('reel')) {
        w.tension += pull * dt * 0.02;
        w.hook.depth -= PLAYER.lineSpeed * dt * 0.6;
      } else {
        w.tension -= 30 * dt;
      }
      w.tension = Math.max(0, Math.min(100, w.tension));
      w.hook.depth = Math.max(0, w.hook.depth);
      if (w.tension >= 100) {
        w.bite = null;
        w.message = 'Line snapped!';
      } else if (w.hook.depth <= 0) {
        w.caught.push(b.kind);
        w.dayCaught.push(b.kind);
        w.dayEarned += b.kind.value;
        w.message = 'Caught a ' + b.kind.name + ' (+' + b.kind.value + ')';
        w.bite = null;
      }
    }
  }
}

function tryUpgrade(w) {
  if (w.rod === SHOP.rod && w.money >= SHOP.rod2.price) {
    w.rod = SHOP.rod2; w.money -= SHOP.rod2.price; w.message = 'Bought ' + SHOP.rod2.name;
  } else if (w.rod === SHOP.rod2 && w.money >= SHOP.rod3.price) {
    w.rod = SHOP.rod3; w.money -= SHOP.rod3.price; w.message = 'Bought ' + SHOP.rod3.name;
  } else if (w.baitKind === SHOP.bait && w.money >= SHOP.bait2.price) {
    w.baitKind = SHOP.bait2; w.money -= SHOP.bait2.price; w.message = 'Bought ' + SHOP.bait2.name;
  } else if (w.baitKind === SHOP.bait2 && w.money >= SHOP.bait3.price) {
    w.baitKind = SHOP.bait3; w.money -= SHOP.bait3.price; w.message = 'Bought ' + SHOP.bait3.name;
  } else {
    w.message = 'Not enough coins.';
  }
}
