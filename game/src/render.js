import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1b6b8a');
    g.addColorStop(1, '#0a2c3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d1e';
    ctx.fillRect(0, FIELD.waterY - 40, 260, 40);
    ctx.fillStyle = '#7a5428';
    ctx.fillRect(20, FIELD.waterY - 90, 18, 50);
    ctx.fillRect(220, FIELD.waterY - 90, 18, 50);
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('REEL DEBT', 40, FIELD.waterY - 50);
  }

  function player() {
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 70, 28, 40);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 34, 36, 6);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#b0b0b0';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 5, 0, Math.PI * 2);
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
    ctx.lineTo(f.x - s * 1.6, f.y - s * 0.4);
    ctx.lineTo(f.x - s * 1.6, f.y + s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8e0d0';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`Day ${w.day}/${8}  ${w.money}g  Bait:${w.bait}`, 300, 34);
    ctx.fillText(`Caught: ${w.caught}  Worth: ${w.dayWorth}g`, 300, 60);
    if (w.state === STATE_PLAY) {
      ctx.fillStyle = '#ffd86a';
      ctx.fillText('SPACE cast  R reel  B shop', 520, 34);
    }
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd86a';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#e8e0d0';
    ctx.fillText('Eight days. Dock fee every dawn. Catch or drown.', FIELD.width / 2, 360);
    ctx.fillText('Press ENTER to fish', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd86a';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SHACK', FIELD.width / 2, 200);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#e8e0d0';
    let y = 270;
    for (const k of Object.keys(SHOP)) {
      if (k.startsWith('rod')) {
        const r = SHOP[k];
        ctx.fillText(`${r.name} — ${r.price}g (pull x${r.pullMul})`, FIELD.width / 2, y);
        y += 34;
      }
    }
    for (const k of Object.keys(SHOP)) {
      if (k.startsWith('bait')) {
        const b = SHOP[k];
        ctx.fillText(`${b.name} — ${b.price}g (bite x${b.biteMul})`, FIELD.width / 2, y);
        y += 34;
      }
    }
    ctx.fillText('U buy  B close', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff8a6a';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OUT OF CASH', FIELD.width / 2, 320);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#e8e0d0';
    ctx.fillText(`You lasted ${w.day} days, caught ${w.caught} fish, worth ${w.dayWorth}g`, FIELD.width / 2, 370);
    ctx.fillText('Press N to try again', FIELD.width / 2, 410);
    ctx.textAlign = 'left';
  }

  return {
    draw(w) {
      clear();
      water();
      dock();
      player();
      if (w.hookY > FIELD.waterY) line(w.hookX, w.hookY);
      for (const f of w.fish) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      if (w.state === STATE_SHOP) shop(w);
      if (w.state === STATE_OVER) over(w);
    },
  };
}
