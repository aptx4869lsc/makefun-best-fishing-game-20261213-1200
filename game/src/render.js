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
    g.addColorStop(0, '#1b4b6b');
    g.addColorStop(1, '#08131e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    for (let x = 0; x <= FIELD.width; x += 16) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(PLAYER.x - 8, FIELD.height - 48, 16, 24);
    if (world.cast) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(world.hookX, world.hookY);
      ctx.stroke();
      ctx.fillStyle = '#e0e0e0';
      ctx.beginPath();
      ctx.arc(world.hookX, world.hookY, FISH.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
      ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
      ctx.fill();
      if (f.state === FISH_STATE.BITING) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(f.x - 4, f.y - 4, 8, 8);
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day} / ${5}`, 20, 30);
    ctx.fillText(`\$${world.money}`, 20, 56);
    ctx.fillText(`Caught: ${world.caught}`, 20, 82);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 160, 30);
    if (world.state === STATE_PLAY && world.biting) {
      ctx.fillStyle = '#ffd700';
      ctx.fillText('REEL NOW!', FIELD.width / 2 - 60, 140);
    }
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to start', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 100);
    ctx.font = '18px monospace';
    let y = 160;
    for (const item of world.shopItems) {
      ctx.fillText(`${item.name} - \$${item.price} (${item.owned ? 'owned' : 'press U'})`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText(`Day worth: \$${dayWorth(world)}`, FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', FIELD.width / 2, 250);
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${world.caught} fish and earned \$${world.totalEarned}`, FIELD.width / 2, 310);
    ctx.fillText(`Day worth: \$${dayWorth(world)}`, FIELD.width / 2, 350);
    ctx.fillText('Press N to restart', FIELD.width / 2, 410);
    ctx.textAlign = 'left';
  }

  function draw(world, input) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_OVER) { gameOver(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    rod(world);
    fish(world);
    hud(world);
  }

  return { draw };
}
