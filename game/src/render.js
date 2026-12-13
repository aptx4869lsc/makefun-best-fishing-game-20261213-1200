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
    g.addColorStop(0, '#1b6f8a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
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
    ctx.lineTo(f.x - s * 1.6, f.y - s * 0.5);
    ctx.lineTo(f.x - s * 1.6, f.y + s * 0.5);
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${8}  ${w.money}g  Bait:${w.bait}  Dock:${w.dockPaid}g`, 20, 30);
    if (w.state === STATE_PLAY) {
      ctx.fillText(`Caught: ${w.caught} fish worth ${w.dayValue}g`, 20, 56);
    }
  }

  function title(w) {
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Eight days. Cast with Space, reel with R, shop with B.', FIELD.width / 2, 360);
    ctx.fillText('Press Enter to start', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SHOP — Day ${w.day} — ${w.money}g`, FIELD.width / 2, 120);
    ctx.font = '20px monospace';
    ctx.textAlign = 'left';
    let y = 180;
    for (const k of Object.keys(SHOP)) {
      const it = SHOP[k];
      ctx.fillText(`${it.name}: ${it.price}g`, 300, y);
      y += 36;
    }
    ctx.fillText('Press U to buy rod, B to close', 300, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e2d0';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${w.day} over. Caught ${w.caught} fish, worth ${w.dayValue}g.`, FIELD.width / 2, 340);
    ctx.fillText(`After dock fee you have ${w.money}g. Press N for next day.`, FIELD.width / 2, 390);
    ctx.textAlign = 'left';
  }

  return {
    draw(w, input) {
      clear();
      water();
      player();
      if (w.hook) line(w.hook.x, w.hook.y);
      for (const f of w.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY + 20) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      if (w.state === STATE_SHOP) shop(w);
      if (w.state === STATE_OVER) over(w);
    },
  };
}
