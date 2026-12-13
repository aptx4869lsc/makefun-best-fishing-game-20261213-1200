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
    g.addColorStop(0, '#1d5a7a');
    g.addColorStop(1, '#0a2438');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c7a3';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 40, 28, 40);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 48, 36, 12);
    ctx.strokeStyle = '#caa472';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 44);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius || 5, 0, Math.PI * 2);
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
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day} / ${8}  Money $${w.money}  Caught ${w.caught}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - w.time))}s`, 20, 56);
  }

  function title(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 250);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 280);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(8,19,30,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '20px monospace';
    let y = 180;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} - $${item.price}`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText(`Press U to buy, B to leave`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function over(w) {
    ctx.fillStyle = 'rgba(8,19,30,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${w.day} WORTH $${dayWorth(w)}`, FIELD.width / 2, 260);
    ctx.fillText('Press N to restart', FIELD.width / 2, 320);
    ctx.textAlign = 'left';
  }

  function draw(world, input) {
    clear();
    water();
    player();
    if (world.state === STATE_TITLE) { title(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
  }

  return { draw };
}
