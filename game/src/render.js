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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6 + Math.sin(x / 40) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + 6 + Math.sin((x + 12) / 40) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(PLAYER.x - 18, 100, 36, 14);
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK.radius, 0, Math.PI * 2);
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
    ctx.fillText(`Day ${w.day}/${MAX_DAY}  ${w.timeLeft.toFixed(0)}s`, 20, 30);
    ctx.fillText(`Coins ${w.money}`, 20, 56);
    ctx.fillText(`Catch ${w.caught.join(', ') || '—'}`, 20, 82);
    ctx.fillText(`Rod ${w.rod}  Bait ${w.bait}`, 20, 108);
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. A dock fee. A rod that is not yours yet.', FIELD.width / 2, 360);
    ctx.fillText('Space cast · R reel · B shop · Enter start', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DOCK SHOP', FIELD.width / 2, 200);
    ctx.font = '22px monospace';
    let y = 270;
    for (const [key, item] of Object.entries(SHOP)) {
      if (key === 'rod' || key === 'bait') continue;
      const owned = (key.startsWith('rod') ? w.rod : w.bait) === item.name;
      ctx.fillText(`${item.name} — ${item.price} coins${owned ? ' (owned)' : ''}`, FIELD.width / 2, y);
      y += 36;
    }
    ctx.fillText(`Press U to buy the highlighted item · B to close`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(w.won ? 'DEBT CLEARED' : 'THE DOCK WINS', FIELD.width / 2, 300);
    ctx.font = '22px monospace';
    ctx.fillText(`Day ${w.day} of ${MAX_DAY}. Coins ${w.money}. Caught ${w.caught.length}.`, FIELD.width / 2, 360);
    ctx.fillText('Enter to fish again', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      player();
      for (const f of world.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY + 20) fish(f);
      if (world.hook.cast) line(world.hook);
      if (world.state === STATE_PLAY) hud(world);
      if (world.state === STATE_TITLE) title(world);
      if (world.state === STATE_SHOP) shop(world);
      if (world.state === STATE_OVER) over(world);
    },
  };
}
