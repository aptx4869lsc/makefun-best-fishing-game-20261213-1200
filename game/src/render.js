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
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 90;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 4);
      }
      ctx.stroke();
    }
  }

  function sky() {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.waterY);
    g.addColorStop(0, '#1a2a3a');
    g.addColorStop(1, '#2a4a5a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.waterY);
    ctx.fillStyle = '#d4a855';
    ctx.beginPath();
    ctx.arc(1100, 50, 28, 0, Math.PI * 2);
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 10);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(PLAYER.x - 12, FIELD.waterY - 14, 24, 14);
  }

  function line(hook) {
    if (!hook.active) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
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
    ctx.save();
    ctx.translate(f.x, f.y);
    const dir = f.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -8 + Math.sin(f.wiggle) * 4);
    ctx.lineTo(-f.size - 10, 8 + Math.sin(f.wiggle) * 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.15, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Bait ${world.bait}  ${Math.ceil(world.dayTime)}s`, 20, 28);
    ctx.fillText(`Caught: ${world.totalCaught}`, 20, 50);
  }

  function title(world) {
    ctx.fillStyle = '#e8d5a0';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#a0c0d0';
    ctx.fillText('Cast (Space)  Reel (R)  Shop (B)  Upgrade (U)', FIELD.width / 2, 260);
    ctx.fillText('Pay the dock fee. Catch the big ones. Survive 8 days.', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.85)';
    ctx.fillRect(200, 120, 880, 480);
    ctx.strokeStyle = '#5a8aaa';
    ctx.lineWidth = 2;
    ctx.strokeRect(200, 120, 880, 480);
    ctx.fillStyle = '#e8d5a0';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} END — Money $${world.money}`, FIELD.width / 2, 170);
    ctx.font = '16px monospace';
    ctx.fillStyle = '#c0d0e0';
    let y = 210;
    ctx.fillText(`Rod: ${world.rod.name}`, 280, y); y += 30;
    ctx.fillText('[U] Tackle Rod $40', 280, y); y += 30;
    ctx.fillText('[U] Boat Rod $120', 280, y); y += 30;
    ctx.fillText(`Bait: ${world.bait}`, 280, y); y += 30;
    ctx.fillText('[U] Worms x10 $5', 280, y); y += 30;
    ctx.fillText('[U] Minnows x10 $12', 280, y); y += 30;
    ctx.fillStyle = '#a0d0a0';
    ctx.fillText('[B] Restock and fish again', 280, y + 20);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(10,20,32,0.9)';
    ctx.fillRect(200, 160, 880, 400);
    ctx.fillStyle = '#e8d5a0';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SEASON ENDED', FIELD.width / 2, 230);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#c0d0e0';
    ctx.fillText(`Total caught: ${world.totalCaught}`, FIELD.width / 2, 290);
    ctx.fillText(`Money left: $${world.money}`, FIELD.width / 2, 320);
    ctx.fillText('[N] New season', FIELD.width / 2, 380);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    sky();
    water();
    rod();
    for (const f of world.fish) fish(f);
    line(world.hook);
    if (world.state === STATE_PLAY) hud(world);
    if (world.state === STATE_TITLE) title(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
