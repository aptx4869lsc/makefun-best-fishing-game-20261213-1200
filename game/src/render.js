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
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 20, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 34, 28, 34);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius ?? 9, 0, Math.PI * 2);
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
    ctx.closePath();
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/8   $${w.money}   Caught ${w.caught}`, 20, 34);
    if (w.state === STATE_PLAY && w.hooked) {
      ctx.fillText('REEL (R)', 20, 64);
      const pct = Math.round((w.hp / w.hpMax) * 100);
      ctx.fillRect(20, 70, 160, 12);
      ctx.fillStyle = '#7fe0a0';
      ctx.fillRect(20, 70, 160 * (pct / 100), 12);
    }
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd86b';
    ctx.font = '34px monospace';
    ctx.fillText('SHOP  (B to close)', 40, 70);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    let y = 120;
    for (const it of w.shopList) {
      ctx.fillText(`${it.name}  $${it.price}  [U buy]`, 40, y);
      y += 34;
    }
    ctx.fillText(`Day worth so far: $${dayWorth(w)}`, 40, y + 10);
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd86b';
    ctx.font = '56px monospace';
    ctx.fillText('REEL DEBT', 40, 200);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText('Cast (Space)  Reel (R)  Shop (B)  Upgrade (U)', 40, 260);
    ctx.fillText('8 days. Dock fee $10/day. Survive the loan.', 40, 296);
    ctx.fillText('Press Enter to fish.', 40, 332);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff8a8a';
    ctx.font = '48px monospace';
    ctx.fillText('LOOTED BY THE BANK', 40, 220);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${w.caught} fish and still owed $${w.debt}.`, 40, 280);
    ctx.fillText('Press N to try again.', 40, 316);
  }

  function draw(w) {
    clear();
    water();
    player();
    if (w.hook) line(w.hook);
    for (const f of w.fish) fish(f);
    hud(w);
    if (w.state === STATE_TITLE) title(w);
    else if (w.state === STATE_SHOP) shop(w);
    else if (w.state === STATE_OVER) over(w);
  }

  return { draw };
}
