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
    g.addColorStop(1, '#06202c');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function rodLine(hookY) {
    ctx.strokeStyle = '#c9d6df';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const s = f.size;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, s, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - s, f.y);
    ctx.lineTo(f.x - s * 1.7, f.y - s * 0.5);
    ctx.lineTo(f.x - s * 1.7, f.y + s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1a24';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.55, f.y - s * 0.1, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  \u20ac${w.money}  Caught: ${w.caught}`, 20, 34);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 60);
    if (w.state === STATE_PLAY && w.cast && w.hookY > FIELD.waterY) {
      ctx.fillText('R to reel', 20, 86);
    }
  }

  function title(w) {
    ctx.fillStyle = '#e8f1f5';
    ctx.font = 'bold 56px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.font = '20px monospace';
    ctx.fillText('Cast, hook fish, pay the dock fee, buy better gear.', FIELD.width / 2, 310);
    ctx.fillText('Enter to start', FIELD.width / 2, 350);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,16,24,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SHOP — Day ${w.day} worth \u20ac${dayWorth(w)}`, FIELD.width / 2, 90);
    ctx.font = '20px monospace';
    ctx.textAlign = 'left';
    let y = 150;
    for (const k of Object.keys(SHOP)) {
      const it = SHOP[k];
      ctx.fillText(`${it.name} — \u20ac${it.price}`, 120, y);
      y += 40;
    }
    ctx.fillText('B: buy rod   U: buy bait   Enter: fish again', 120, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,16,24,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8f1f5';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`BANKRUPT — Day ${w.day}`, FIELD.width / 2, 280);
    ctx.font = '22px monospace';
    ctx.fillText(`Caught ${w.caught} fish, earned \u20ac${w.earned}, ended \u20ac${w.money}`, FIELD.width / 2, 330);
    ctx.fillText('N: new run', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  return {
    draw(w, input) {
      clear();
      water();
      if (w.state === STATE_TITLE) { title(w); return; }
      if (w.state === STATE_SHOP) { shop(w); return; }
      if (w.state === STATE_OVER) { over(w); return; }
      rodLine(w.hookY);
      for (const f of w.fish) fish(f);
      hud(w);
    },
  };
}
