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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + frame * 40) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  let frame = 0;

  function sky() {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.waterY);
    g.addColorStop(0, '#2c3e50');
    g.addColorStop(1, '#5d6d7e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.waterY);
    ctx.fillStyle = '#f7dc6f';
    ctx.beginPath();
    ctx.arc(1120, 52, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 60, FIELD.waterY - 10);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(PLAYER.x - 70, FIELD.waterY - 14, 24, 10);
  }

  function line(w) {
    if (!w.hook.active) return;
    ctx.strokeStyle = 'rgba(236,240,241,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(w.hook.x, w.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#bdc3c7';
    ctx.beginPath();
    ctx.arc(w.hook.x, w.hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(w) {
    for (const f of w.fish) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.dir, 1);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size * 0.7, f.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-f.size * 0.6, 0);
      ctx.lineTo(-f.size * 1.1, -f.size * 0.35);
      ctx.lineTo(-f.size * 1.1, f.size * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#17202a';
      ctx.beginPath();
      ctx.arc(f.size * 0.35, -f.size * 0.08, f.size * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (f.state === FISH_STATE.BITING) {
        ctx.fillStyle = '#f4d03f';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('!', f.x - 4, f.y - f.size * 0.6);
      }
    }
  }

  function hud(w) {
    ctx.fillStyle = '#ecf0f1';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}   $${w.money}   Bait ${w.bait}   ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 30);
    ctx.fillText(`Rod: ${w.rod.name}`, 20, 54);
    if (w.message) ctx.fillText(w.message, 20, FIELD.height - 20);
    ctx.fillStyle = '#aab7b8';
    ctx.font = '14px monospace';
    ctx.fillText('Space cast · R reel · B shop · U buy', 20, FIELD.height - 44);
  }

  function title(w) {
    ctx.fillStyle = 'rgba(10,20,32,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4d03f';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.fillStyle = '#ecf0f1';
    ctx.font = '20px monospace';
    ctx.fillText('A day of fishing, a night of debt.', FIELD.width / 2, 310);
    ctx.fillText('Press Enter to fish.', FIELD.width / 2, 350);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(10,20,32,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4d03f';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.textAlign = 'left';
    ctx.font = '20px monospace';
    let y = 180;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillStyle = '#ecf0f1';
      ctx.fillText(`${item.name} — $${item.price}`, 240, y);
      y += 34;
    }
    ctx.fillStyle = '#aab7b8';
    ctx.fillText('Press U to buy the highlighted item, B to close.', 240, y + 10);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4d03f';
    ctx.font = 'bold 44px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${w.day} OVER`, FIELD.width / 2, 240);
    ctx.fillStyle = '#ecf0f1';
    ctx.font = '22px monospace';
    ctx.fillText(`Caught ${w.caught.length} fish, ${Math.round(w.totalWeight)}cm total`, FIELD.width / 2, 300);
    ctx.fillText(`Bank $${w.money}`, FIELD.width / 2, 336);
    ctx.fillText('Press B for the shop, Enter for the next day.', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  return {
    draw(w) {
      frame++;
      clear();
      sky();
      water();
      rod();
      fish(w);
      line(w);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      else if (w.state === STATE_SHOP) shop(w);
      else if (w.state === STATE_OVER) over(w);
    },
  };
}
