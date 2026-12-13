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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FIELD.waterY + i * 12);
      ctx.lineTo(FIELD.width, FIELD.waterY + i * 12 + Math.sin(Date.now() / 1000 + i) * 3);
      ctx.stroke();
    }
  }

  function rodLine(w) {
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(w.hook.x, w.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(w.hook.x, w.hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 5);
    ctx.lineTo(f.x - f.size - 8, f.y + 5);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${w.day}  Money $${w.money}  Bait ${w.bait}  Worth $${w.dayWorth}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 50);
    if (w.message) ctx.fillText(w.message, 20, 70);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 250);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '16px monospace';
    let y = 180;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillText(`${item.name} - $${item.price}`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText(`Day worth: $${w.dayWorth}`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  return function render(w) {
    clear();
    if (w.state === STATE_TITLE) {
      water();
      title();
      return;
    }
    water();
    if (w.state === STATE_PLAY) {
      if (w.cast) rodLine(w);
      for (const f of w.fish) fish(f);
      hud(w);
    }
    if (w.state === STATE_SHOP) shop(w);
  };
}
