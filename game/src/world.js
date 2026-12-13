import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a8d08d', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa2', size: 28 },
  { name: 'Catfish', value: 14, color: '#8b7355', size: 38 },
  { name: 'Gar', value: 22, color: '#6b8e23', size: 44 },
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    bait: START_BAIT,
    rod: 'rod',
    caught: [],
    log: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null },
    cast: false,
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    pullTarget: 0,
    reelPulse: 0,
    dayWorth: 0,
    totalWorth: 0,
    random,
    spawnFish() {
      const kind = FISH_KINDS[Math.floor(random() * FISH_KINDS.length)];
      const fromLeft = random() < 0.5;
      w.fish.push({
        kind,
        x: fromLeft ? -40 : 1320,
        y: 200 + random() * 440,
        vx: (fromLeft ? 1 : -1) * (30 + random() * 50),
        state: FISH_STATE.IDLE,
        size: kind.size * (0.8 + random() * 0.5),
        biteAt: 0,
        struggle: 0,
      });
    },
  };
  for (let i = 0; i < 8; i++) w.spawnFish();
  return w;
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.caught = [];
  w.dayWorth = 0;
  w.fish = [];
  w.hook = { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null };
  w.cast = false;
  w.biteTimer = 0;
  w.biteFish = null;
  for (let i = 0; i < 8; i++) w.spawnFish();
}

export function buy(w, item) {
  const price = SHOP[item].price;
  if (w.money < price) return false;
  w.money -= price;
  if (item.startsWith('rod')) w.rod = item;
  else w.bait = item.replace('bait', '').toLowerCase();
  return true;
}

export function dayWorth(w) {
  return w.caught.reduce((s, c) => s + c.value, 0);
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input & ACTION_START) startDay(w);
    return;
  }
  if (w.state === STATE_OVER) {
    if (input & ACTION_RESTART) { w.day = 1; w.money = START_MONEY; startDay(w); }
    return;
  }
  if (w.state === STATE_SHOP) {
    if (input & ACTION_SHOP) w.state = STATE_PLAY;
    return;
  }
  w.time += dt;
  for (const f of w.fish) {
    f.x += f.vx * dt;
    if (f.x < -60 || f.x > 1340) f.vx = -f.vx;
  }
  if (input & ACTION_CAST && !w.cast) {
    w.cast = true;
    w.hook.inWater = true;
    w.hook.y = 260;
    w.biteTimer = 0.4 + w.random() * 1.6;
  }
  if (w.cast && w.hook.inWater) {
    const hook = w.hook;
    if (input & ACTION_REEL) {
      hook.y -= 260 * dt;
      if (hook.y < 150) { w.cast = false; hook.inWater = false; }
    } else {
      hook.y += 18 * dt;
      if (hook.y > 640) hook.y = 640;
    }
    if (!hook.caught) {
      w.biteTimer -= dt;
      if (w.biteTimer <= 0) {
        const near = w.fish.filter((f) => Math.abs(f.x - hook.x) < 60 && Math.abs(f.y - hook.y) < 50);
        if (near.length) {
          const f = near[Math.floor(w.random() * near.length)];
          f.state = FISH_STATE.BITING;
          w.biteFish = f;
          w.biteTimer = FISH.biteWindow;
        } else {
          w.biteTimer = 0.6 + w.random() * 1.4;
        }
      }
      if (w.biteFish && w.biteFish.state === FISH_STATE.BITING) {
        w.biteTimer -= dt;
        if (w.biteTimer <= 0) {
          w.biteFish.state = FISH_STATE.ESCAPING;
          w.biteFish.vx = (w.random() < 0.5 ? -1 : 1) * FISH.escapeSpeed;
          w.biteFish = null;
        }
      }
    }
  }
  if (w.biteFish && (input & ACTION_REEL)) {
    const f = w.biteFish;
    f.state = FISH_STATE.HOOKED;
    w.hook.caught = f;
    w.biteFish = null;
    w.pull = FISH.pullBase * SHOP[w.rod].pullMul;
    w.pullTarget = w.pull;
  }
  if (w.hook.caught) {
    const f = w.hook.caught;
    f.x = w.hook.x;
    f.y = w.hook.y;
    if (input & ACTION_REEL) {
      w.hook.y -= 200 * dt;
      f.struggle += dt;
      w.pullTarget = FISH.pullBase * SHOP[w.rod].pullMul * (1 + Math.sin(f.struggle * 6) * 0.4);
      if (w.hook.y < 150) {
        w.caught.push({ name: f.kind.name, value: f.kind.value, size: f.size });
        w.dayWorth += f.kind.value;
        w.money += f.kind.value;
        w.log.unshift(`Day ${w.day}: ${f.kind.name} for $${f.kind.value}`);
        w.hook.caught = null;
        w.cast = false;
        w.hook.inWater = false;
      }
    } else {
      w.hook.y += 40 * dt;
      if (w.hook.y > 640) {
        f.state = FISH_STATE.ESCAPING;
        f.vx = (w.random() < 0.5 ? -1 : 1) * FISH.escapeSpeed;
        w.hook.caught = null;
        w.cast = false;
        w.hook.inWater = false;
      }
    }
  }
  if (w.time >= DAY_SECONDS) {
    w.state = STATE_SHOP;
    w.totalWorth += w.dayWorth;
  }
}
