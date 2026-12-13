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
    g.addColorStop(0, '#1d4e6b');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX - 60, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8d5b0';
    ctx.fillRect(ROD.tipX - 70, FIELD.waterY - 40, 20, 24);
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${w.day}/${5}  $${w.money}  Caught: ${w.caught.length}`, 16, 24);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 16, 44);
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '28px monospace';
    ctx.fillText('Shop — Day ' + w.day, 440, 200);
    ctx.font = '16px monospace';
    ctx.fillText(`Money: $${w.money}`, 440, 240);
    ctx.fillText('[U] Tackle Rod $40  [B] Worm Bucket $10', 440, 280);
    ctx.fillText('[Enter] Next day', 440, 320);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '28px monospace';
    ctx.fillText('The dock collected its fee.', 440, 200);
    ctx.font = '16px monospace';
    ctx.fillText(`Total worth: $${w.total}`, 440, 240);
    ctx.fillText('[N] New game', 440, 280);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.fillText('REEL DEBT', 500, 300);
    ctx.font = '16px monospace';
    ctx.fillText('Cast with Space, reel with R. Pay the dock fee each day.', 380, 350);
    ctx.fillText('[Enter] fish', 560, 390);
  }

  return function render(w) {
    clear();
    water();
    player();
    if (w.state === STATE_PLAY) {
      line(w.hook);
      for (const f of w.fish) fish(f);
      hud(w);
    } else if (w.state === STATE_SHOP) {
      shop(w);
    } else if (w.state === STATE_OVER) {
      over(w);
    } else {
      title();
    }
  };
}
