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
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      const y = FIELD.waterY + 20 + i * 30;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x < FIELD.width; x += 40) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 3);
      }
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(600, 60, 80, 40);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 80);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(world) {
    if (!world.hook.inWater) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size - 8, f.y - 6);
      ctx.lineTo(f.x - f.size - 8, f.y + 6);
      ctx.fill();
      if (f.state === FISH_STATE.BITING) {
        ctx.strokeStyle = '#ff4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.size + 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  Bait: ${world.bait}`, 20, 30);
    ctx.fillText(`Time: ${Math.ceil(world.dayTime)}s  Caught: ${world.caught.length}`, 20, 50);
    if (world.bite) {
      ctx.fillStyle = '#ff6644';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('BITE! Reel now!', 500, 90);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(200, 150, 880, 420);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('SHOP', 480, 200);
    ctx.font = '16px monospace';
    let y = 240;
    for (const [key, def] of Object.entries(SHOP)) {
      ctx.fillText(`${def.name} - $${def.price} [${key}]`, 240, y);
      y += 28;
    }
    ctx.fillText(`Money: $${world.money}`, 240, y + 20);
    ctx.fillText('Press B to close', 240, y + 50);
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(200, 150, 880, 420);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`DAY ${world.day} OVER`, 480, 220);
    ctx.font = '18px monospace';
    ctx.fillText(`Caught ${world.caught.length} fish worth $${world.dayValue}`, 260, 270);
    ctx.fillText(`Dock fee $${6}. Net: $${world.dayValue - 6}`, 260, 300);
    ctx.fillText(`Total money: $${world.money}`, 260, 330);
    ctx.fillText('Press N for new game', 260, 400);
  }

  function title() {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('REEL DEBT', 440, 300);
    ctx.font = '18px monospace';
    ctx.fillText('A fishing game. Cast, bite, reel, sell.', 360, 360);
    ctx.fillText('Press Enter to start', 420, 400);
  }

  return function render(world) {
    clear();
    water();
    player();
    fish(world);
    hook(world);
    if (world.state === STATE_TITLE) title();
    else if (world.state === STATE_SHOP) shop(world);
    else if (world.state === STATE_OVER) gameOver(world);
    else hud(world);
  };
}
