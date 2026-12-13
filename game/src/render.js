import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#0a1420';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d5a78');
    g.addColorStop(1, '#08243a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#7fd4e8';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) / 40) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function player() {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 44);
    ctx.fillStyle = '#3b2a1a';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 50, 36, 8);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = '#dfe9ef';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath();
    ctx.arc(hookX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8f2f6';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`Coins ${w.money}`, 20, 56);
    ctx.fillText(`Caught ${w.caught}`, 20, 82);
    if (w.state === STATE_PLAY && w.cast) {
      ctx.fillText('R: reel   C: cast   B: shop', FIELD.width - 260, 30);
    }
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8f2f6';
    ctx.font = '34px monospace';
    ctx.fillText('SHOP', FIELD.width / 2 - 40, 90);
    ctx.font = '20px monospace';
    let y = 150;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — ${item.price}g`, 120, y);
      y += 34;
    }
    ctx.fillText(`Day worth: ${dayWorth(w)}g`, 120, y + 20);
    ctx.fillText('B: close', FIELD.width - 160, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8b23a';
    ctx.font = '44px monospace';
    ctx.fillText('DEBT COLLECTED', FIELD.width / 2 - 160, 260);
    ctx.fillStyle = '#e8f2f6';
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${w.caught} fish and paid ${w.day * 10}g in dock fees.`, 140, 330);
    ctx.fillText('Press N to try again', 140, 370);
  }

  function title() {
    ctx.fillStyle = '#e8b23a';
    ctx.font = '56px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 150, 240);
    ctx.fillStyle = '#e8f2f6';
    ctx.font = '22px monospace';
    ctx.fillText('Cast, reel, and pay the dock before the day ends.', 140, 320);
    ctx.fillText('Enter to start', 140, 360);
  }

  return {
    draw(w) {
      clear();
      water();
      if (w.state === STATE_TITLE) { title(); return; }
      if (w.state === STATE_OVER) { over(w); return; }
      if (w.state === STATE_SHOP) { shop(w); return; }
      player();
      if (w.cast) line(w.hookX, w.hookY);
      for (const f of w.fish) fish(f);
      hud(w);
    },
  };
}
