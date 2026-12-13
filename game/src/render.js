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
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 30 + i * 26;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3);
      ctx.stroke();
    }
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(PLAYER.x - 52, FIELD.height - 52, 24, 24);
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const s = f.size;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - s, f.y);
    ctx.lineTo(f.x - s * 1.6, f.y - s * 0.5);
    ctx.lineTo(f.x - s * 1.6, f.y + s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#101010';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}  $${w.money}  Caught: ${w.caught}  Best: $${w.bestDay}`, 16, 28);
    if (w.state === STATE_PLAY) {
      ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 16, 50);
    }
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 250);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 310);
    ctx.fillText('Pay the dock fee, upgrade your gear, survive 8 days', FIELD.width / 2, 340);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    ctx.textAlign = 'left';
    let y = 180;
    for (const item of w.shopList) {
      ctx.fillStyle = item.owned ? '#7a8a7a' : '#e8eef2';
      ctx.fillText(`${item.name} — $${item.price}  [U to buy]`, 220, y);
      y += 34;
    }
    ctx.fillText(`Money: $${w.money}   Day worth so far: $${dayWorth(w)}`, 220, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 44px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BANKRUPT', FIELD.width / 2, 240);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`You lasted ${w.day} days, caught ${w.caught} fish, best day $${w.bestDay}`, FIELD.width / 2, 300);
    ctx.fillText('Press P to restart', FIELD.width / 2, 340);
    ctx.textAlign = 'left';
  }

  return {
    draw(w, t) {
      clear();
      water();
      rod();
      if (w.hook) line(w.hook.x, w.hook.y);
      for (const f of w.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      else if (w.state === STATE_SHOP) shop(w);
      else if (w.state === STATE_OVER) over(w);
    },
  };
}
