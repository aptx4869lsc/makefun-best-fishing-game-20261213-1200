import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';
import { FISH_KINDS } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1b4f6b');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin(x * 0.02 + Date.now() * 0.002) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9cbb0';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 60, 28, 60);
    ctx.fillStyle = '#6b4f3a';
    ctx.fillRect(PLAYER.x - 18, FIELD.waterY - 20, 36, 20);
    ctx.strokeStyle = '#caa472';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 50);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(hook) {
    if (!hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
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
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}`, 20, 30);
    ctx.fillText(`$${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Today $${world.dayValue}`, FIELD.width - 200, 30);
    ctx.fillText(`Total $${world.totalValue}`, FIELD.width - 200, 56);
    ctx.fillText(`${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 200, 82);
  }

  function title() {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f5d97a';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space · Set the hook · Reel with R', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 56);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f5d97a';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DOCK SHOP', FIELD.width / 2, 120);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    let y = 180;
    for (const r of [SHOP.rod, SHOP.rod2, SHOP.rod3]) {
      ctx.fillText(`${r.name} — $${r.price} (pull x${r.pullMul})`, FIELD.width / 2, y);
      y += 40;
    }
    y += 20;
    for (const b of [SHOP.bait, SHOP.bait2, SHOP.bait3]) {
      ctx.fillText(`${b.name} — $${b.price} (bite x${b.biteMul})`, FIELD.width / 2, y);
      y += 40;
    }
    ctx.fillText(`You have $${world.money}`, FIELD.width / 2, y + 30);
    ctx.fillText('Press B to fish · U to buy', FIELD.width / 2, y + 70);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f5d97a';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SEASON IS OVER', FIELD.width / 2, FIELD.height / 2 - 60);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`You caught ${world.caught.length} fish worth $${world.totalValue}`, FIELD.width / 2, FIELD.height / 2);
    ctx.fillText(`Paid the dock $${DOCK_FEE * MAX_DAY}`, FIELD.width / 2, FIELD.height / 2 + 40);
    ctx.fillText('Press N to restart', FIELD.width / 2, FIELD.height / 2 + 90);
    ctx.textAlign = 'left';
  }

  return function render(world, input) {
    clear();
    water();
    player();
    hook(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) title();
    else if (world.state === STATE_SHOP) shop(world);
    else if (world.state === STATE_OVER) over(world);
  };
}
