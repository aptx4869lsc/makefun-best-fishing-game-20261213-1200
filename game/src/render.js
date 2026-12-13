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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#8a6b3c';
    ctx.fillRect(PLAYER.x - 14, FIELD.height - 46, 28, 22);
  }

  function line(hook) {
    if (!hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK.radius, 0, Math.PI * 2);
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
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}`, 20, 30);
    ctx.fillText(`Money ${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Day value ${world.dayValue}`, FIELD.width - 200, 30);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 200, 56);
    ctx.fillStyle = '#ffd0a0';
    ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '34px monospace';
    ctx.fillText(`Day ${world.day} — the dock`, 120, 90);
    ctx.font = '20px monospace';
    ctx.fillText(`Today's catch: ${world.dayCaught.join(', ') || 'nothing'}`, 120, 140);
    ctx.fillText(`Day worth: ${world.dayValue}  (dock fee ${DOCK_FEE})`, 120, 170);
    ctx.fillText(`Money: ${world.money}`, 120, 200);
    ctx.fillText('[U] Tackle Rod 40   [U] Copper Rod 120', 120, 250);
    ctx.fillText('[U] Grub 6   [U] Minnow 15', 120, 280);
    ctx.fillText('[Enter] Next day', 120, 340);
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 120, 200);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days of fishing. The dock takes its cut.', 120, 260);
    ctx.fillText('[Enter] Cast off', 120, 320);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.fillText('THE LAKE IS CLOSED', 120, 200);
    ctx.font = '22px monospace';
    ctx.fillText(`Eight days, ${world.totalValue} total.`, 120, 260);
    ctx.fillText('[Enter] Fished out', 120, 320);
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    rod();
    line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
  };
}
