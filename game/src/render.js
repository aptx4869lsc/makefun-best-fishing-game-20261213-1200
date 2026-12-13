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
    g.addColorStop(0, '#1b4b6b');
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#7fb3d5';
    ctx.globalAlpha = 0.25;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FIELD.waterY + 20 + i * 30);
      ctx.lineTo(FIELD.width, FIELD.waterY + 20 + i * 30);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function player() {
    ctx.fillStyle = '#d9c58a';
    ctx.fillRect(PLAYER.x - 14, FIELD.waterY - 60, 28, 60);
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 50);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#b0bec5';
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
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day} / ${8}`, 20, 30);
    ctx.fillText(`Coins: ${world.coins}`, 20, 54);
    ctx.fillText(`Caught: ${world.caught}`, 20, 78);
    const t = Math.max(0, Math.ceil(DAY_SECONDS - world.time));
    ctx.fillText(`Time: ${t}`, FIELD.width - 120, 30);
  }

  function draw(world, input) {
    clear();
    water();
    player();
    if (world.hook.active) line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fff';
      ctx.font = '48px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
      ctx.font = '20px monospace';
      ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 20);
      ctx.textAlign = 'left';
    }
    if (world.state === STATE_SHOP) drawShop(world);
    if (world.state === STATE_OVER) drawOver(world);
  }

  function drawShop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillText(`${item.name} — ${item.price} coins`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText('Press B to close', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function drawOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DAY END', FIELD.width / 2, FIELD.height / 2 - 60);
    ctx.font = '22px monospace';
    ctx.fillText(`Caught: ${world.caught}  Coins: ${world.coins}`, FIELD.width / 2, FIELD.height / 2);
    ctx.fillText('Press N for new day', FIELD.width / 2, FIELD.height / 2 + 50);
    ctx.textAlign = 'left';
  }

  return { draw };
}
