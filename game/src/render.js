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
    for (let i = 0; i < 8; i++) {
      const y = FIELD.waterY + 20 + i * 70 + Math.sin(Date.now() / 600 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin(x / 30 + i) * 4);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(PLAYER.x - 8, 40, 16, 56);
    ctx.fillStyle = '#d4a373';
    ctx.beginPath();
    ctx.arc(PLAYER.x, 36, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 48);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 3, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  $${world.money}  Bait:${world.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 16, 24);
    ctx.fillText(`Caught: $${world.dayWorth}`, 16, 44);
    if (world.message && world.messageTimer > 0) {
      ctx.fillStyle = '#ffd700';
      ctx.font = '20px monospace';
      ctx.fillText(world.message, FIELD.width / 2 - 100, 80);
    }
  }

  function title() {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast: Space   Reel: R   Shop: B', FIELD.width / 2, 260);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH: $${world.dayWorth}`, FIELD.width / 2, 120);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '18px monospace';
    ctx.fillText(`Cash: $${world.money}  Bait: ${world.bait}  Rod: ${world.rod.name}`, FIELD.width / 2, 170);
    ctx.fillText('Press U to buy the next upgrade', FIELD.width / 2, 220);
    ctx.fillText('Press Space to start next day', FIELD.width / 2, 260);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BANKRUPT', FIELD.width / 2, 200);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '20px monospace';
    ctx.fillText(`Total worth: $${world.totalWorth}`, FIELD.width / 2, 260);
    ctx.fillText('Press N to restart', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    player();
    if (world.state === STATE_PLAY && world.cast) line(world.hookY);
    for (const f of world.fish) fish(f);
    if (world.state === STATE_PLAY || world.state === STATE_SHOP || world.state === STATE_OVER) hud(world);
    if (world.state === STATE_TITLE) title();
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
