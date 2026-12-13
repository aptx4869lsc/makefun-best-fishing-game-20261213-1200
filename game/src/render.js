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
    g.addColorStop(1, '#06222e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c7a3';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = '#e8e8e8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 5, 0, Math.PI * 2);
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
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${8}  ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`Coins ${w.money}  Bait ${w.bait}`, 20, 56);
    ctx.fillText(`Caught ${w.caught}  Value ${w.value}`, 20, 82);
    if (w.state === STATE_PLAY) ctx.fillText('Space cast · R reel · B shop', 20, FIELD.height - 20);
  }

  function title(w) {
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '52px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 130, 300);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. The dock takes six a night.', FIELD.width / 2 - 190, 360);
    ctx.fillText('Enter to start', FIELD.width / 2 - 80, 420);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '34px monospace';
    ctx.fillText('Tackle Shop', 40, 70);
    ctx.font = '20px monospace';
    let y = 120;
    for (const item of w.shopItems) {
      ctx.fillText(`${item.name} — ${item.price} coins`, 40, y);
      y += 34;
    }
    ctx.fillText('U buy · B leave', 40, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4f4f4';
    ctx.font = '40px monospace';
    ctx.fillText('The dock collected its fee.', 40, 300);
    ctx.font = '24px monospace';
    ctx.fillText(`Day ${w.day} worth ${w.value} coins · caught ${w.caught}`, 40, 350);
    ctx.fillText('N fish again', 40, 400);
  }

  return {
    draw(w) {
      clear();
      water();
      player();
      if (w.hook) line(w.hook.x, w.hook.y);
      for (const f of w.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      if (w.state === STATE_SHOP) shop(w);
      if (w.state === STATE_OVER) over(w);
    },
  };
}
