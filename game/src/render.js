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
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#c9b38a';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 40);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 30, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 9;

  function fish(f) {
    ctx.fillStyle = f.kind.color;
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
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY_DAY}`, 20, 30);
    ctx.fillText(`Money $${world.money}`, 20, 54);
    ctx.fillText(`Bait ${world.bait}`, 20, 78);
    ctx.fillText(`Time ${Math.max(0, DAY_SECONDS - world.time).toFixed(0)}s`, FIELD.width - 160, 30);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  const MAX_DAY_DAY = 8;

  function shop(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '34px monospace';
    ctx.fillText('Gear Shop', FIELD.width / 2 - 90, 90);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#e8e8e8';
    let y = 150;
    for (const [key, item] of Object.entries(SHOP)) {
      ctx.fillText(`${item.name} - $${item.price}`, 120, y);
      y += 40;
    }
    ctx.fillStyle = '#9ad';
    ctx.fillText(`Money $${world.money}`, FIELD.width - 220, 150);
    ctx.fillText('Press B to go back to the water', 120, FIELD.height - 40);
  }

  function title() {
    ctx.fillStyle = '#ffd76a';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 180, 260);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText('A fishing trip you cannot afford', FIELD.width / 2 - 200, 320);
    ctx.fillText('Press Enter to start', FIELD.width / 2 - 130, 380);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,10,18,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '40px monospace';
    ctx.fillText('Trip Over', FIELD.width / 2 - 120, 200);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#e8e8e8';
    ctx.fillText(`Total worth: $${world.totalWorth}`, FIELD.width / 2 - 130, 270);
    ctx.fillText(world.message, FIELD.width / 2 - 260, 320);
    ctx.fillText('Press N for a new trip', FIELD.width / 2 - 140, 400);
  }

  return function render(world) {
    clear();
    if (world.state === STATE_TITLE) return title();
    water();
    player();
    for (const f of world.fish) fish(f);
    if (world.cast) line(world.hook);
    if (world.state === STATE_PLAY) hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
