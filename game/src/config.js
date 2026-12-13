export const FIELD = { width: 1280, height: 720, waterY: 96 };
export const STEP = 1 / 60;
export const PLAYER = { x: 640, lineSpeed: 420 };
export const ROD = { tipX: 640, tipY: 120 };
export const HOOK = { radius: 9 };
export const FISH = {
  minSize: 14, maxSize: 46, maxOnLine: 6, biteWindow: 1.1,
  pullBase: 26, pullSpread: 70, escapeSpeed: 190,
};
export const SHOP = {
  rod: { name: 'Cheap Rod', price: 0, pullMul: 1.0 },
  rod2: { name: 'Tackle Rod', price: 40, pullMul: 1.35 },
  rod3: { name: 'Guadalupe Bass Rod', price: 120, pullMul: 1.8 },
  bait: { name: 'Worms', price: 5, count: 10 },
  bait2: { name: 'Nightcrawlers', price: 12, count: 12 },
  line: { name: 'Fluorocarbon', price: 0, strength: 1 },
  line2: { name: 'Braided', price: 30, strength: 1.6 },
};
export const START_BAIT = 10;
export const START_MONEY = 20;
export const DAY_SECONDS = 90;
export const ESCAPE_DEPTH = 620;
