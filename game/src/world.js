import { FISH, PLAYER, ROD, SHOP, START_BAIT, START_MONEY, DAY_SECONDS, MAX_DAY, DOCK_FEE, LEVEL_UP } from './config.js';
import { createRandom } from './random.js';

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_SHOP = 'shop';
export const STATE_OVER = 'over';

export const FISH_STATE = { IDLE: 0, BITING: 1, HOOKED: 2, ESCAPING: 3 };

const FISH_KINDS = [
  { name: 'Bluegill', value: 3, color: '#7fb3d5', size: 16 },
  { name: 'Crappie', value: 5, color: '#a9c4b2', size: 20 },
  { name: 'Bass', value: 9, color: '#5d8aa8', size: 30 },
  { name: 'Catfish', value: 14, color: '#8d7b68', size: 38 },
  { name: 'Gar', value: 22, color: '#6b8e83', size: 44 },
  { name: 'Sturgeon', value: 40, color: '#9aa7b0', size: 46 },
];

export function createWorld(seed) {
  return {
    state: STATE_TITLE,
    time: 0,
    day: 1,
    money: START_MONEY,
    rod: SHOP.rod,
    bait: SHOP[START_BAIT],
    line: SHOP.line,
    caught: [],
    caughtValue: 0,
    fish: [],
    hook: { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null },
    biteTimer: 0,
    biteFish: null,
    biteWindow: 0,
    reelPulse: 0,
    log: [],
    logTimer: 0,
    random: createRandom(seed),
    dayTime: DAY_SECONDS,
    dayWorth: 0,
    totalWorth: 0,
    over: false,
  };
}

export function startDay(world) {
  world.state = STATE_PLAY;
  world.time = 0;
  world.dayTime = DAY_SECONDS;
  world.caught = [];
  world.caughtValue = 0;
  world.fish = [];
  world.hook = { x: ROD.tipX, y: ROD.tipY + 40, inWater: false, caught: null };
  world.biteTimer = 0;
  world.biteFish = null;
  world.biteWindow = 0;
  world.reelPulse = 0;
  world.over = false;
  for (let i = 0; i < 8; i++) spawnFish(world);
}

function spawnFish(world) {
  const kind = FISH_KINDS[Math.floor(world.random() * FISH_KINDS.length)];
  const size = kind.size + (world.random() - 0.5) * 6;
  world.fish.push({
    kind,
    size,
    x: 80 + world.random() * (FIELD_W - 160),
    y: 160 + world.random() * 480,
    vx: (world.random() - 0.5) * 40,
    vy: (world.random() - 0.5) * 20,
    state: FISH_STATE.IDLE,
    biteAt: 0,
  });
}

const FIELD_W = 1280;

export function step(world, input, dt) {
  if (world.state === STATE_TITLE) {
    if (input.pressed().has('Enter')) startDay(world);
    return;
  }
  if (world.state === STATE_OVER) {
    if (input.pressed().has('KeyN')) {
      world.day = 1;
      world.money = START_MONEY;
      world.rod = SHOP.rod;
      world.bait = SHOP[START_BAIT];
      world.line = SHOP.line;
      world.totalWorth = 0;
      startDay(world);
    }
    return;
  }
  if (world.state === STATE_SHOP) {
    if (input.pressed().has('KeyB')) world.state = STATE_PLAY;
    return;
  }

  world.time += dt;
  world.dayTime -= dt;
  if (world.dayTime <= 0) {
    endDay(world);
    return;
  }

  const held = input.held();
  const hook = world.hook;

  if (input.pressed().has('Space') || input.pressed().has('KeyC')) {
    if (!hook.inWater && !hook.caught) {
      hook.inWater = true;
      hook.y = 200;
      world.log = ['Cast out.'];
      world.logTimer = 2;
    }
  }

  if (held.has('KeyR') || held.has('ArrowUp') || held.has('KeyW')) {
    if (hook.inWater) {
      hook.y -= 420 * dt;
      world.reelPulse = 1;
      if (hook.caught) {
        hook.caught.x = hook.x;
        hook.caught.y = hook.y;
      }
    }
  } else {
    world.reelPulse *= 0.9;
  }

  if (hook.inWater && hook.y < 180) {
    hook.inWater = false;
    if (hook.caught) {
      landFish(world, hook.caught);
      hook.caught = null;
    }
  }

  if (input.pressed().has('KeyB') && !hook.inWater) {
    world.state = STATE_SHOP;
    return;
  }

  for (const f of world.fish) {
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < 60 || f.x > FIELD_W - 60) f.vx *= -1;
    if (f.y < 150 || f.y > 660) f.vy *= -1;
    if (f.state === FISH_STATE.IDLE && hook.inWater && !hook.caught) {
      const dx = f.x - hook.x;
      const dy = f.y - hook.y;
      const d = Math.hypot(dx, dy);
      if (d < 30) {
        f.state = FISH_STATE.BITING;
        f.biteAt = world.time;
        world.biteFish = f;
        world.biteWindow = FISH.biteWindow / world.bait.biteMul;
        world.log = [f.kind.name + ' is biting!'];
        world.logTimer = 2;
      }
    }
    if (f.state === FISH_STATE.BITING) {
      const since = world.time - f.biteAt;
      if (since > world.biteWindow) {
        f.state = FISH_STATE.ESCAPING;
        world.biteFish = null;
        world.log = [f.kind.name + ' got away.'];
        world.logTimer = 2;
      }
    }
    if (f.state === FISH_STATE.ESCAPING) {
      f.vx *= 1 + dt;
      f.vy *= 1 + dt;
    }
  }

  if (world.biteFish && held.has('KeyR')) {
    const f = world.biteFish;
    f.state = FISH_STATE.HOOKED;
    hook.caught = f;
    world.biteFish = null;
    world.log = [f.kind.name + ' on the line!'];
    world.logTimer = 2;
  }

  if (world.logTimer > 0) world.logTimer -= dt;
}

function landFish(world, f) {
  world.caught.push(f);
  world.caughtValue += f.kind.value;
  world.log = [f.kind.name + ' caught! +' + f.kind.value + ' coins'];
  world.logTimer = 2;
}

function endDay(world) {
  world.state = STATE_OVER;
  world.over = true;
  world.dayWorth = world.caughtValue - DOCK_FEE;
  world.totalWorth += Math.max(0, world.dayWorth);
  world.log = ['Day ' + world.day + ' worth ' + Math.max(0, world.dayWorth) + ' coins.'];
  world.logTimer = 4;
}

export function buy(world, key) {
  const item = SHOP[key];
  if (!item || world.money < item.price) return false;
  world.money -= item.price;
  if (key === 'rod' || key === 'rod2' || key === 'rod3') world.rod = item;
  if (key === 'bait' || key === 'bait2' || key === 'bait3') world.bait = item;
  if (key === 'line' || key === 'line2') world.line = item;
  return true;
}

export function dayWorth(world) {
  return Math.max(0, world.caughtValue - DOCK_FEE);
}
