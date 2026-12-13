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
    g.addColorStop(0, '#1d5f8a');
    g.addColorStop(1, '#08243a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 6 + Math.sin(x / 30) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + 6 + Math.sin((x + 20) / 30) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, FIELD.height - 60);
    ctx.stroke();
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
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}/${8}  Cash $${w.cash}  Log $${w.logValue}`, 16, 28);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(w.timeLeft))}s`, 16, 50);
    if (w.cast && w.hookY > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(ROD.tipX, w.hookY, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function panel(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, 160);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '18px monospace';
    const lines = [
      'Cast: Space   Reel: R',
      'Open shop: B   Buy: U',
      'Pay the dock fee, clear the debt, survive 8 days.',
    ];
    lines.forEach((l, i) => ctx.fillText(l, FIELD.width / 2 - 160, 240 + i * 28));
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('SHOP', 40, 60);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '18px monospace';
    let y = 110;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = w.rod === key || w.bait === key;
      ctx.fillText(`${item.name} - $${item.price}`, 60, y);
      y += 28;
    }
    ctx.fillText(`Press U to buy the highlighted item`, 60, y + 10);
  }

  return {
    draw(w) {
      clear();
      water();
      rod();
      for (const f of w.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY + 20) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) panel(w);
      if (w.state === STATE_SHOP) shop(w);
      if (w.state === STATE_OVER) {
        ctx.fillStyle = 'rgba(4,12,20,0.85)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.fillStyle = '#ff6b6b';
        ctx.font = 'bold 40px monospace';
        ctx.fillText('GAME OVER', FIELD.width / 2 - 100, 200);
        ctx.fillStyle = '#e8f1f5';
        ctx.font = '18px monospace';
        ctx.fillText(`You caught ${w.caught} fish and paid $${w.paid}.`, FIELD.width / 2 - 160, 260);
      }
    },
  };
}
