import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Perch', value: 5, color: '#d5a76b', size: 20 },
  { name: 'Bass', value: 9, color: '#5a8f5a', size: 28 },
  { name: 'Pike', value: 15, color: '#6b8f4a', size: 36 },
  { name: 'Catfish', value: 22, color: '#8f7a5a', size: 42 },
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
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, inWater: false, caught: null },
    cast: false,
    line: [],
    dayWorth: 0,
    totalWorth: 0,
    message: '',
    random,
  };
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.caught = [];
  w.dayWorth = 0;
  w.fish = [];
  w.hook = { x: ROD.tipX, y: ROD.tipY, inWater: false, caught: null };
  w.cast = false;
  w.line = [];
  spawnFish(w, 4);
}

function spawnFish(w, n) {
  for (let i = 0; i < n; i++) {
    const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
    w.fish.push({
      kind,
      x: 100 + w.random() * (FIELD_W - 200),
      y: 200 + w.random() * 400,
      vx: (w.random() - 0.5) * 60,
      state: FISH_STATE.IDLE,
      biteTimer: 0,
      size: kind.size + (w.random() - 0.5) * 8,
    });
  }
}

const FIELD_W = 1280;

export function step(w, input, dt) {
  if (w.state === STATE_PLAY) stepPlay(w, input, dt);
}

function stepPlay(w, input, dt) {
  w.time += dt;
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_SHOP;
    w.message = 'Day over — sell your catch';
    return;
  }
  if (input.cast && !w.cast && w.bait > 0) {
    w.cast = true;
    w.bait--;
    w.hook.inWater = true;
    w.hook.x = ROD.tipX + (w.random() - 0.5) * 200;
    w.hook.y = 300 + w.random() * 300;
  }
  if (w.cast && w.hook.inWater) {
    if (input.reel) {
      w.hook.y -= 300 * dt;
      if (w.hook.caught) {
        w.hook.caught.x = w.hook.x;
        w.hook.caught.y = w.hook.y;
      }
      if (w.hook.y <= ROD.tipY + 10) {
        landFish(w);
      }
    }
    for (const f of w.fish) {
      if (f.state === FISH_STATE.IDLE && Math.abs(f.x - w.hook.x) < 40 && Math.abs(f.y - w.hook.y) < 30) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
      }
      if (f.state === FISH_STATE.BITING) {
        f.biteTimer -= dt;
        if (f.biteTimer <= 0) {
          f.state = FISH_STATE.ESCAPING;
          f.vx = (w.random() - 0.5) * FISH.escapeSpeed;
        }
      }
      if (f.state === FISH_STATE.BITING && input.reel) {
        f.state = FISH_STATE.HOOKED;
        w.hook.caught = f;
      }
    }
  }
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE || f.state === FISH_STATE.ESCAPING) {
      f.x += f.vx * dt;
      f.y += Math.sin(w.time * 2 + f.x) * 10 * dt;
      if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    }
  }
  w.fish = w.fish.filter((f) => f.state !== FISH_STATE.ESCAPING || f.x > 0 && f.x < FIELD_W);
  if (w.fish.length < 3) spawnFish(w, 2);
}

function landFish(w) {
  const f = w.hook.caught;
  if (f) {
    w.caught.push(f.kind);
    w.dayWorth += f.kind.value;
    w.message = `Caught a ${f.kind.name}! +${f.kind.value}`;
  }
  w.cast = false;
  w.hook.inWater = false;
  w.hook.caught = null;
}

export function buy(w, item) {
  if (w.money >= item.price) {
    w.money -= item.price;
    if (item === SHOP.rod || item === SHOP.rod2 || item === SHOP.rod3) w.rod = item;
    else w.bait += item.count;
    return true;
  }
  return false;
}

export function dayWorth(w) {
  return w.dayWorth;
}
