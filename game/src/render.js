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
    g.addColorStop(0, '#1d5f7a');
    g.addColorStop(1, '#0a2b38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 4);
      ctx.lineTo(x + 12, FIELD.waterY + 4);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3b22';
    ctx.fillRect(0, FIELD.waterY - 18, 120, 18);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(0, FIELD.waterY - 18, 120, 4);
  }

  function player() {
    ctx.fillStyle = '#e8d9c0';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 44, 20, 26);
    ctx.fillStyle = '#3b6ea5';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 22, 28, 6);
    ctx.strokeStyle = '#c9b28a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 40);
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
    ctx.fillStyle = '#d94f4f';
    ctx.beginPath();
    ctx.arc(hookX, hookY, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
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
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day} / ${MAX_DAY}`, 20, 30);
    ctx.fillText(`Coins: ${w.money}`, 20, 54);
    ctx.fillText(`Bait: ${w.bait}`, 20, 78);
    ctx.fillText(`Caught: ${w.caught}`, 200, 30);
    ctx.fillText(`Time: ${Math.ceil(w.timeLeft)}s`, 200, 54);
  }

  function title(w) {
    ctx.fillStyle = 'rgba(4,10,18,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 240);
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 300);
    ctx.fillText('Pay the dock fee, buy bait, survive 8 days', FIELD.width / 2, 330);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#e8f4ff';
    let y = 180;
    for (const item of w.shopItems) {
      ctx.textAlign = 'left';
      ctx.fillText(`${item.name} — ${item.price} coins`, 320, y);
      y += 34;
    }
    ctx.textAlign = 'center';
    ctx.fillText(`Coins: ${w.money}   Bait: ${w.bait}`, FIELD.width / 2, y + 20);
    ctx.fillText('Press B to close', FIELD.width / 2, y + 60);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(4,10,18,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', FIELD.width / 2, 220);
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '22px monospace';
    ctx.fillText(`You survived ${w.day} days and caught ${w.caught} fish.`, FIELD.width / 2, 290);
    ctx.fillText(`The day was worth ${dayWorth(w)} coins.`, FIELD.width / 2, 330);
    ctx.fillText('Press N to restart', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  return {
    draw(world, input) {
      clear();
      water();
      dock();
      if (world.state === STATE_TITLE) { player(); title(world); return; }
      if (world.state === STATE_SHOP) { player(); shop(world); return; }
      if (world.state === STATE_OVER) { player(); over(world); return; }
      player();
      for (const f of world.fish) if (f.state !== FISH_STATE.IDLE) fish(f);
      if (world.cast) line(world.hook.x, world.hook.y);
      hud(world);
    },
  };
}
