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
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FIELD.waterY + 8 + i * 10);
      ctx.lineTo(FIELD.width, FIELD.waterY + 8 + i * 10);
      ctx.stroke();
    }
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 8, FIELD.height - 48, 16, 16);
    if (world.cast && world.hook.inWater) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ROD.tipX, ROD.tipY);
      ctx.lineTo(world.hook.x, world.hook.y);
      ctx.stroke();
      ctx.fillStyle = '#d0d0d0';
      ctx.beginPath();
      ctx.arc(world.hook.x, world.hook.y, FISH.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}   Money $${world.money}   Debt $${Math.max(0, world.debt)}`, 16, 28);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s   Bait: ${world.bait.name}   Rod: ${world.rod.name}`, 16, 50);
    if (world.message) ctx.fillText(world.message, 16, 72);
    ctx.fillText('Space: cast   R: reel   B: shop', 16, FIELD.height - 12);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '28px monospace';
    ctx.fillText('Bait & Tackle', 40, 60);
    ctx.font = '16px monospace';
    let y = 110;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key.startsWith('rod') && world.rod === item) || (key.startsWith('bait') && world.bait === item);
      ctx.fillText(`${item.name} — $${item.price}${owned ? ' (owned)' : ''}`, 40, y);
      y += 30;
    }
    ctx.fillText(`Money: $${world.money}`, 40, y + 20);
    ctx.fillText('Press B to close', 40, y + 50);
  }

  function render(world) {
    clear();
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = '#e8eef2';
      ctx.font = '40px monospace';
      ctx.fillText('REEL DEBT', FIELD.width / 2 - 120, 200);
      ctx.font = '18px monospace';
      ctx.fillText('You owe the dock $60. Fish it off.', FIELD.width / 2 - 160, 250);
      ctx.fillText('Press Enter to start', FIELD.width / 2 - 90, 290);
      water();
      return;
    }
    if (world.state === STATE_SHOP) {
      shop(world);
      return;
    }
    water();
    rod(world);
    for (const f of world.fish) fish(f);
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(4,10,18,0.8)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#e8eef2';
      ctx.font = '24px monospace';
      ctx.fillText(world.message, 40, 200);
      ctx.font = '16px monospace';
      ctx.fillText('Press Enter for the next day', 40, 240);
    }
    hud(world);
  }

  return { render };
}
