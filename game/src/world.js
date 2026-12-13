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
  { name: 'Bass', value: 9, color: '#5a8f5a', size: 28 },
  { name: 'Catfish', value: 14, color: '#8a7a6a', size: 38 },
  { name: 'Gar', value: 22, color: '#6a8a9a', size: 44 },
];

export function createWorld(seed) {
  const random = createRandom(seed);
  const w = {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    baitCount: 3,
    caught: [],
    caughtValue: 0,
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, cast: false, depth: 0 },
    line: [],
    biteTimer: 0,
    biteFish: null,
    pull: 0,
    message: '',
    random,
  };
  return w;
}

export function spawnFish(w) {
  const kind = FISH_KINDS[Math.floor(w.random() * FISH_KINDS.length)];
  const size = kind.size + (w.random() - 0.5) * FISH.minSize;
  const x = 80 + w.random() * (FIELD.width - 160);
  w.fish.push({
    kind, size, x, y: FIELD.waterY + 40 + w.random() * 300,
    state: FISH_STATE.IDLE, vx: (w.random() - 0.5) * 40, vy: 0,
    biteTimer: 0, value: kind.value,
  });
}

export function startDay(w) {
  w.state = STATE_PLAY;
  w.time = 0;
  w.caught = [];
  w.caughtValue = 0;
  w.fish = [];
  w.hook.cast = false;
  w.hook.depth = 0;
  w.biteFish = null;
  w.pull = 0;
  for (let i = 0; i < 6; i++) spawnFish(w);
}

export function step(w, input, dt) {
  if (w.state !== STATE_PLAY) return;
  w.time += dt;
  if (w.time >= DAY_SECONDS) { endDay(w); return; }
  if (w.fish.length < 8 && w.random() < 0.02) spawnFish(w);
  for (const f of w.fish) {
    if (f.state === FISH_STATE.IDLE) {
      f.x += f.vx * dt;
      if (f.x < 60 || f.x > FIELD.width - 60) f.vx *= -1;
      if (w.hook.cast && w.random() < 0.01 * w.bait.bites) {
        f.state = FISH_STATE.BITING;
        f.biteTimer = FISH.biteWindow;
        w.biteFish = f;
      }
    } else if (f.state === FISH_STATE.BITING) {
      f.biteTimer -= dt;
      if (f.biteTimer <= 0) { f.state = FISH_STATE.ESCAPING; w.biteFish = null; }
    } else if (f.state === FISH_STATE.HOOKED) {
      f.x = w.hook.x; f.y = w.hook.y;
    }
  }
  if (input.isPressed([[ACTION_CAST]]) && !w.hook.cast) {
    w.hook.cast = true;
    w.hook.depth = 0;
  }
  if (w.hook.cast) {
    w.hook.depth += PLAYER.lineSpeed * dt;
    w.hook.y = FIELD.waterY + 40 + w.hook.depth;
    w.hook.x = ROD.tipX + Math.sin(w.time * 2) * 30;
    if (input.isDown([[ACTION_REEL]])) {
      w.hook.depth -= PLAYER.lineSpeed * 0.7 * dt;
      if (w.biteFish && w.biteFish.state === FISH_STATE.BITING) {
        w.biteFish.state = FISH_STATE.HOOKED;
        w.pull = FISH.pullBase + w.random() * FISH.pullSpread;
      }
    }
    if (w.biteFish && w.biteFish.state === FISH_STATE.HOOKED) {
      w.hook.depth -= (w.pull / w.rod.pullMul) * dt;
      if (w.hook.depth < 0) {
        w.caught.push(w.biteFish);
        w.caughtValue += w.biteFish.value;
        w.money += w.biteFish.value;
        w.biteFish = null;
        w.hook.cast = false;
        w.hook.depth = 0;
      }
    }
    if (w.hook.depth < 0) { w.hook.depth = 0; w.hook.cast = false; }
    if (w.hook.y > FIELD.height - 20) { w.hook.cast = false; w.hook.depth = 0; }
  }
}

export function endDay(w) {
  w.state = STATE_OVER;
  w.money -= DOCK_FEE;
  w.message = `Day ${w.day}: caught ${w.caught.length} fish, worth $${w.caughtValue}. Dock fee $${DOCK_FEE}.`;
}

export function buy(w, item) {
  if (w.money < item.price) { w.message = 'Not enough money.'; return false; }
  w.money -= item.price;
  if (item === SHOP.rod || item === SHOP.rod2 || item === SHOP.rod3) w.rod = item;
  if (item === SHOP.bait || item === SHOP.bait2 || item === SHOP.lure) { w.bait = item; w.baitCount += 3; }
  return true;
}

export function dayWorth(w) { return w.caughtValue; }
