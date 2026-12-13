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
    g.addColorStop(0, '#1a5276');
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.02) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) * 0.02) * 3);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d5d8dc';
    ctx.fillRect(PLAYER.x - 12, 60, 24, 36);
    ctx.strokeStyle = '#85929e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#aab7b8';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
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
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  $${world.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    if (world.message) ctx.fillText(world.message, 20, 54);
    ctx.fillText(`Caught: ${world.caught.length}`, 20, 78);
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px monospace';
    ctx.fillText('Dock Shop — B to close', 40, 80);
    ctx.font = '18px monospace';
    let y = 130;
    for (const key of Object.keys(SHOP)) {
      const item = SHOP[key];
      ctx.fillText(`${item.name} — $${item.price}`, 40, y);
      y += 30;
    }
    ctx.fillText(`Day worth: $${world.caught.reduce((s, k) => s + k.value, 0)}`, 40, y + 20);
  }

  function title() {
    ctx.fillStyle = '#ffffff';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', 440, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Press Enter to fish', 500, 360);
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) return title();
    player();
    if (world.state === STATE_PLAY || world.state === STATE_OVER) {
      line(world.hook);
      for (const f of world.fish) fish(f);
      hud(world);
    }
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = '32px monospace';
      ctx.fillText('Out of money — game over', 380, 340);
    }
  };
}
