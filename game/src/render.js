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
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a9';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 44, 28, 44);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 40);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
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
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  \u20ac${world.money}  Debt \u20ac${world.debt}`, 20, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 54);
    if (world.message && world.messageTimer > 0) {
      ctx.fillStyle = '#ffb347';
      ctx.fillText(world.message, 20, FIELD.height - 20);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '34px monospace';
    ctx.fillText(`Day ${world.day} closed — worth \u20ac${world.dayWorth}`, 140, 120);
    ctx.font = '20px monospace';
    ctx.fillText(`Bank \u20ac${world.money}   Debt \u20ac${world.debt}`, 140, 160);
    ctx.fillText('[U] Tackle Rod \u20ac40   [B] Back out', 140, 220);
    ctx.fillText('Worms \u20ac5   Crickets \u20ac12   Dock Permit \u20ac25', 140, 250);
  }

  function title() {
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 340, 260);
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space, reel with R. Pay the dock, clear the debt.', 300, 320);
    ctx.fillText('[Enter] fish today', 460, 380);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.94)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = '44px monospace';
    ctx.fillText(world.debt <= 0 ? 'Debt cleared!' : 'The dock took your rod', 300, 280);
    ctx.font = '22px monospace';
    ctx.fillText(`Total worth \u20ac${world.totalWorth} over ${world.day} days`, 400, 340);
    ctx.fillText('[N] do it again', 480, 400);
  }

  return function render(world) {
    clear();
    if (world.state === STATE_TITLE) { water(); player(); title(); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    if (world.state === STATE_SHOP) { water(); player(); shop(world); return; }
    water();
    player();
    for (const f of world.fish) if (f.state !== FISH_STATE.HOOKED) fish(f);
    if (world.hook.cast) line(world.hook);
    if (world.bite) {
      ctx.strokeStyle = '#ff5a5a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(world.bite.x, world.bite.y, world.bite.size + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    hud(world);
  };
}
