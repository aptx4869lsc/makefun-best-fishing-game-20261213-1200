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
    const grad = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    grad.addColorStop(0, '#1a4a6a');
    grad.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x < FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + 4);
      ctx.lineTo(x + 20, FIELD.waterY + 4);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(PLAYER.x - 8, FIELD.waterY - 40, 16, 40);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook() {
    const h = window.__world?.hook;
    if (!h || !h.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(h.x, h.y, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  $${world.money}  ${world.caught.length} fish`, 20, 30);
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 50);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space: cast  R: reel  B: shop', 20, FIELD.height - 20);
    }
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText('SHOP', 40, 60);
    ctx.font = '16px monospace';
    let y = 100;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price}`, 40, y);
      y += 28;
    }
    ctx.fillText('Press B to close', 40, y + 20);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to fish', FIELD.width / 2, FIELD.height / 2 + 20);
    ctx.textAlign = 'left';
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BANKRUPT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '18px monospace';
    ctx.fillText(`You caught ${world.caught.length} fish worth $${dayWorth(world)}`, FIELD.width / 2, FIELD.height / 2);
    ctx.fillText('Press N to restart', FIELD.width / 2, FIELD.height / 2 + 40);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    player();
    hook();
    fish(world);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) gameOver(world);
  };
}
