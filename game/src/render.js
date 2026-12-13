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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 40, 20, 40);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 48, 28, 10);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 44);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${w.day}  Cash $${w.cash}  Fish ${w.caught}`, 16, 24);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 16, 44);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '28px monospace';
    ctx.fillText('SHOP', 40, 80);
    ctx.font = '16px monospace';
    let y = 130;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const s = SHOP[key];
      const owned = w.owned[key];
      ctx.fillText(`${s.name} - $${s.price} ${owned ? '(owned)' : ''}`, 40, y);
      y += 28;
    }
    ctx.fillText(`Day worth: $${dayWorth(w)}`, 40, y + 20);
    ctx.fillText('Press B to close', 40, y + 48);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.fillText('BANKRUPT', 40, 200);
    ctx.font = '18px monospace';
    ctx.fillText(`You reached day ${w.day} and caught ${w.caught} fish.`, 40, 250);
    ctx.fillText('Press N to restart', 40, 290);
  }

  function title(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', 40, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast, reel, pay the dock fee. Survive 8 days.', 40, 250);
    ctx.fillText('Press Enter to start', 40, 280);
  }

  return {
    draw(w) {
      clear();
      water();
      player();
      if (w.cast) line(w.hookY);
      for (const f of w.fish) fish(f);
      if (w.state === STATE_PLAY) hud(w);
      else if (w.state === STATE_SHOP) shop(w);
      else if (w.state === STATE_OVER) over(w);
      else if (w.state === STATE_TITLE) title(w);
    },
  };
}
