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
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a9';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 50);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(240,240,240,0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 30, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 5, 0, Math.PI * 2);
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
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}`, 20, 30);
    ctx.fillText(`\$${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Time ${Math.ceil(world.timeLeft)}s`, FIELD.width - 140, 30);
    ctx.fillText(`Caught ${world.caught}`, FIELD.width - 140, 56);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '34px monospace';
    ctx.fillText('Dock Shop', 40, 70);
    ctx.font = '20px monospace';
    let y = 120;
    for (const it of world.shopItems) {
      ctx.fillText(`${it.name} \$${it.price} (${it.desc})`, 40, y);
      y += 34;
    }
    ctx.fillText(`Money \$${world.money}  Bait ${world.bait}`, 40, y + 20);
    ctx.fillText('Press B to close', 40, y + 60);
  }

  function title() {
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '52px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 130, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', 320, 260);
    ctx.fillText('Eight days to pay off the dock', 420, 290);
    ctx.fillText('Press Enter to start', 500, 340);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '40px monospace';
    ctx.fillText(world.won ? 'Dock Paid!' : 'Out of Money', FIELD.width / 2 - 120, 300);
    ctx.font = '22px monospace';
    ctx.fillText(`Day ${world.day} worth \$${world.dayEarned}`, FIELD.width / 2 - 100, 350);
    ctx.fillText(`Total caught ${world.caught}`, FIELD.width / 2 - 90, 390);
    ctx.fillText('Press N to restart', FIELD.width / 2 - 80, 440);
  }

  return {
    draw(world, input) {
      clear();
      if (world.state === STATE_TITLE) { water(); player(); title(); return; }
      if (world.state === STATE_SHOP) { water(); player(); shop(world); return; }
      if (world.state === STATE_OVER) { water(); player(); over(world); return; }
      water();
      player();
      if (world.cast) line(world.hook);
      for (const f of world.fish) fish(f);
      hud(world);
    },
  };
}
