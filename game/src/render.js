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
    g.addColorStop(1, '#0b2b3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const y = FIELD.waterY + Math.sin(x * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function boat() {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 70, FIELD.waterY);
    ctx.lineTo(PLAYER.x + 70, FIELD.waterY);
    ctx.lineTo(PLAYER.x + 50, FIELD.waterY + 26);
    ctx.lineTo(PLAYER.x - 50, FIELD.waterY + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5c3a1a';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 4);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    if (!hook.active) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir, 1);
    ctx.fillStyle = f.state === FISH_STATE.HOOKED ? '#e8a33d' : '#6fa8c7';
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size * 0.6, f.size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size * 0.6, 0);
    ctx.lineTo(-f.size * 0.95, -f.size * 0.3);
    ctx.lineTo(-f.size * 0.95, f.size * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.size * 0.3, -f.size * 0.08, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud(w) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  $${w.money}  Bait:${w.bait}  Caught:${w.caught}`, 20, 34);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 60);
    if (w.messageTimer > 0) {
      ctx.fillStyle = '#ffd166';
      ctx.font = '24px monospace';
      ctx.fillText(w.message, FIELD.width / 2 - 120, FIELD.height - 30);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(8,18,28,0.92)';
    ctx.fillRect(240, 120, 800, 480);
    ctx.strokeStyle = '#4a7a94';
    ctx.lineWidth = 2;
    ctx.strokeRect(240, 120, 800, 480);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 34px monospace';
    ctx.fillText(title, 280, 180);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 280, 230 + i * 32));
  }

  function draw(w) {
    clear();
    water();
    boat();
    rod();
    for (const f of w.fish) fish(f);
    line(w.hook);
    hud(w);

    if (w.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast with SPACE, reel with R.', 'Bait costs money. Fish pay rent.', 'Survive the day, buy better gear.', 'Press ENTER to fish.']);
    } else if (w.state === STATE_SHOP) {
      const items = [`Rod: ${w.rod.name}`, `Bait: ${w.baitItem.name}`, `Boat: ${w.boat.name}`, `Money: $${w.money}`, 'B: buy rod  U: buy bait', 'N: buy boat  ESC: fish'];
      panel('SHOP', items);
    } else if (w.state === STATE_OVER) {
      panel('DAY END', [`Caught: ${w.caught} fish`, `Day worth: $${w.caughtValue}`, `Total: $${w.money}`, 'Press ENTER for the shop', 'ESC to restart']);
    }
  }

  return { draw };
}
