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
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin(x * 0.03 + performance.now() * 0.002) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, FIELD.waterY - 24, 180, 24);
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(0, FIELD.waterY - 24, 180, 6);
  }

  function player() {
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(150, FIELD.waterY - 60, 14, 40);
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(140, FIELD.waterY - 24, 34, 6);
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(164, FIELD.waterY - 50);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function line(hook) {
    if (!hook.active) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fishList(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 10, f.y - 8);
      ctx.lineTo(f.x - f.size - 10, f.y + 8);
      ctx.fill();
      ctx.fillStyle = '#101010';
      ctx.beginPath();
      ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  $${world.money}  worms:${world.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.dayTime))}s`, 20, 30);
    ctx.fillText(world.message, 20, 56);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space cast  R reel  B shop', 20, FIELD.height - 20);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.85)';
    ctx.fillRect(300, 140, 680, 440);
    ctx.strokeStyle = '#d9a441';
    ctx.strokeRect(300, 140, 680, 440);
    ctx.fillStyle = '#d9a441';
    ctx.font = '28px monospace';
    ctx.fillText(`Day ${world.day} ledger — catch worth $${world.dayValue}`, 340, 190);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#e8e8e8';
    let y = 230;
    for (const f of world.caught) { ctx.fillText(`${f.kind.name}  +$${f.kind.value}`, 340, y); y += 26; }
    y += 14;
    const items = [SHOP.rod2, SHOP.rod3, SHOP.bait, SHOP.line];
    for (const it of items) {
      ctx.fillText(`${it.name} — $${it.price}   [U]`, 340, y);
      y += 30;
    }
    ctx.fillText(`Dock fee $${10} — press Enter for day ${world.day + 1}`, 340, y + 20);
  }

  function title() {
    ctx.fillStyle = '#d9a441';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 380, 260);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText('Cast, reel, pay the dock. Eight days to clear the loan.', 360, 320);
    ctx.fillText('[Enter] start', 500, 380);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(240, 160, 800, 400);
    ctx.fillStyle = '#d9a441';
    ctx.font = '40px monospace';
    ctx.fillText(world.totalValue >= 120 ? 'LOAN CLEARED' : 'DOCK TOOK YOUR BOAT', 300, 260);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Total catch value $${world.totalValue}`, 320, 320);
    ctx.fillText('[N] new run', 420, 380);
  }

  return function render(world) {
    clear();
    water();
    dock();
    player();
    fishList(world);
    line(world.hook);
    hud(world);
    if (world.state === STATE_TITLE) title();
    else if (world.state === STATE_SHOP) shop(world);
    else if (world.state === STATE_OVER) over(world);
  };
}
