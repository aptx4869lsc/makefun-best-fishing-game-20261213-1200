import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';
import { FISH_KINDS } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d5b7a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d9b5';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 46, 28, 46);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 12, 36, 12);
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX + 34, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 34, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const kind = FISH_KINDS[f.kind];
    const s = f.size;
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, s, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - s, f.y);
    ctx.lineTo(f.x - s * 1.7, f.y - s * 0.5);
    ctx.lineTo(f.x - s * 1.7, f.y + s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8d9b5';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.max(0, Math.ceil(world.timeLeft))}s`, 20, 30);
    ctx.fillText(`Coins ${world.money}`, 20, 56);
    const bait = SHOP['bait' + (world.baitLevel + 1)];
    ctx.fillText(`Bait ${bait.name}`, 20, 82);
    ctx.fillText(`Caught ${world.caught}`, 20, 108);
  }

  function title() {
    ctx.fillStyle = 'rgba(4,12,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space or click, reel with R or Up', FIELD.width / 2, 360);
    ctx.fillText('Open the shop with B, buy with U', FIELD.width / 2, 392);
    ctx.fillText('Eight days, a dock fee of 5 each dawn', FIELD.width / 2, 424);
    ctx.fillText('Press Enter to cast off', FIELD.width / 2, 470);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE DOCK SHOP', FIELD.width / 2, 140);
    ctx.font = '22px monospace';
    let y = 210;
    for (const key of ['rod2', 'rod3']) {
      const rod = SHOP[key];
      const owned = world.rodLevel >= (key === 'rod2' ? 1 : 2);
      ctx.fillText(`${rod.name}  ${rod.price}g  pull x${rod.pullMul.toFixed(2)}`, FIELD.width / 2, y);
      y += 40;
    }
    for (const key of ['bait2', 'bait3']) {
      const bait = SHOP[key];
      ctx.fillText(`${bait.name}  ${bait.price}g  bite x${bait.biteMul.toFixed(1)}`, FIELD.width / 2, y);
      y += 40;
    }
    ctx.fillText(`Press U to buy the highlighted item`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c9';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(world.won ? 'YOU CLEARED THE DEBT' : 'THE DOCK OWNS YOU', FIELD.width / 2, 300);
    ctx.font = '24px monospace';
    ctx.fillText(`Caught ${world.caught} fish, ${world.money} coins left`, FIELD.width / 2, 360);
    ctx.fillText('Press N for a new run', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      player();
      if (world.hook.cast) line(world.hook);
      for (const f of world.fish) fish(f);
      hud(world);
      if (world.state === STATE_TITLE) title();
      else if (world.state === STATE_SHOP) shop(world);
      else if (world.state === STATE_OVER) over(world);
    },
  };
}
