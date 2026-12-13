export const FIELD = { width: 1440, height: 800, waterY: 110 };
export const STEP = 1 / 60;
export const PLAYER = { x: 720, lineSpeed: 460 };
export const ROD = { tipX: 720, tipY: 140 };
export const HOOK = { radius: 10 };
export const FISH = {
  minSize: 14, maxSize: 46, maxOnLine: 6, biteWindow: 1.1,
  pullBase: 26, pullSpread: 70, escapeSpeed: 190,
};
export const SHOP = {
  rod: { name: 'Cheap Rod', price: 0, pullMul: 1.0 },
  rod2: { name: 'Tackle Rod', price: 40, pullMul: 1.35 },
  rod3: { name: 'Greenheart Rod', price: 120, pullMul: 1.8 },
  bait: { name: 'Worms', price: 0, biteMul: 1.0 },
  bait2: { name: 'Crickets', price: 15, biteMul: 1.4 },
  bait3: { name: 'Minnows', price: 45, biteMul: 2.0 },
};
export const START_MONEY = 20;
export const START_BAIT = 'worm';
export const DOCK_FEE = 5;
export const DAY_SECONDS = 90;
export const MAX_DAY = 8;
export const LEVEL_UP = 1.15;
