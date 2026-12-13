import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Bass', value: 8, color: '#c98a5a', size: 24 },
  { name: 'Catfish', value: 14, color: '#6a6a6a', size: 34 },
  { name: 'Trout', value: 22, color: '#d98a4a', size: 30 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    day: 1,
    time: 0,
    timeLeft: DAY_SECONDS,
    money: START_MONEY,
    rod: SHOP.rod.name,
    bait: SHOP.bait.name,
    caught: [],
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY, cast: false, fish: null },
    won: false,
    random,
  };
  for (let i = 0; i < 6; i++) spawnFish(w);
  return w;
}

function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  w.fish.push({
    x: 120 + w.random() * (FIELD.width - 240),
    y: FIELD.waterY + 40 + w.random() * (FIELD.height - FIELD.waterY - 120),
    size: kind.size,
    color: kind.color,
    state: FISH_STATE.IDLE,
    kind: kind.name,
    value: kind.value,
    vx: (w.random() - 0.5) * 40,
    vy: (w.random() - 0.5) * 20,
    pull: 0,
  });
}

export function startDay(w) {
  w.time = 0;
  w.timeLeft = DAY_SECONDS;
  w.hook.cast = false;
  w.hook.fish = null;
  w.fish = [];
  for (let i = 0; i < 6; i++) spawnFish(w);
}

export function nextDay(w) {
  w.day += 1;
  w.money -= DOCK_FEE;
  startDay(w);
  if (w.day > MAX_DAY) {
    w.state = STATE_OVER;
    w.won = w.money >= 0;
  }
}

export function step(w, input, dt) {
  if (w.state === STATE_TITLE) {
    if (input.pressed(16)) { w.state = STATE_PLAY; startDay(w); }
    return;
  }
  if (w.state === STATE_OVER) {
    if (input.pressed(16)) {
      const fresh = createWorld(1);
      Object.assign(w, fresh);
      w.state = STATE_TITLE;
    }
    return;
  }
  if (input.down(4) && w.state === STATE_PLAY) { w.state = STATE_SHOP; return; }
  if (w.state === STATE_SHOP) {
    if (input.down(4)) w.state = STATE_PLAY;
    if (input.down(8)) {
      const item = SHOP.rod2;
      if (w.money >= item.price && w.rod !== item.name) { w.money -= item.price; w.rod = item.name; }
    }
    return;
  }

  w.time += dt;
  w.timeLeft = Math.max(0, DAY_SECONDS - w.time);
  if (w.timeLeft <= 0) { nextDay(w); return; }

  if (input.down(1) && !w.hook.cast) {
    w.hook.cast = true;
    w.hook.x = ROD.tipX;
    w.hook.y = FIELD.waterY + 60;
  }

  if (w.hook.cast) {
    if (input.down(2)) {
      w.hook.y -= PLAYER.lineSpeed * dt;
      if (w.hook.fish) {
        const f = w.hook.fish;
        f.pull += dt * 10;
        w.hook.y -= Math.sin(f.pull) * 30 * dt;
        if (w.hook.y < ROD.tipY + 20) {
          w.caught.push(f.kind);
          w.money += f.value;
          w.hook.cast = false;
          w.hook.fish = null;
          spawnFish(w);
        }
      }
    } else if (w.hook.fish) {
      const f = w.hook.fish;
      f.pull += dt * 4;
      w.hook.y += Math.sin(f.pull) * 60 * dt;
      if (f.pull > 6) {
        f.state = FISH_STATE.ESCAPING;
        w.hook.fish = null;
        w.hook.cast = false;
      }
    } else {
      w.hook.y += 40 * dt;
      if (w.hook.y > FIELD.height - 20) { w.hook.cast = false; }
      for (const f of w.fish) {
        if (f.state === FISH_STATE.IDLE && Math.hypot(f.x - w.hook.x, f.y - w.hook.y) < f.size + 12) {
          f.state = FISH_STATE.BITING;
          w.hook.fish = f;
          f.pull = 0;
          break;
        }
      }
    }
    if (w.hook.y < ROD.tipY + 20 && w.hook.fish) {
      const f = w.hook.fish;
      w.caught.push(f.kind);
      w.money += f.value;
      w.hook.cast = false;
      w.hook.fish = null;
      spawnFish(w);
    }
  }

  for (const f of w.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 80 || f.x > FIELD.width - 80) f.vx *= -1;
    if (f.y < FIELD.waterY + 30 || f.y > FIELD.height - 40) f.vy *= -1;
    if (f.state === FISH_STATE.ESCAPING) {
      f.y += 200 * dt;
      if (f.y > FIELD.height) Object.assign(f, spawnFish(w));
    }
  }
}
