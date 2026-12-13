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
    g.addColorStop(0, '#1b4f6b');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 20, FIELD.waterY + Math.sin((x + 20) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(0, FIELD.waterY - 24, 220, 24);
    ctx.fillStyle = '#3d2814';
    ctx.fillRect(20, FIELD.waterY, 12, 60);
    ctx.fillRect(180, FIELD.waterY, 12, 60);
  }

  function angler() {
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(PLAYER.x - 10, FIELD.waterY - 70, 20, 46);
    ctx.fillStyle = '#e8c46a';
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 82, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 6, FIELD.waterY - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius * 0.6, 0, Math.PI * 2);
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
      ctx.lineTo(f.x - f.size - 10, f.y - 6);
      ctx.lineTo(f.x - f.size - 10, f.y + 6);
      ctx.closePath();
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  $${world.money}  bait ${world.bait}`, 20, 30);
    ctx.fillText(`Day value $${world.dayValue}`, 20, 56);
    if (world.message) ctx.fillText(world.message, 20, 82);
    if (world.bite) {
      ctx.fillStyle = '#ff5544';
      ctx.fillText('TENSION', FIELD.width - 160, 30);
      ctx.fillRect(FIELD.width - 160, 36, 140, 12);
      ctx.fillStyle = '#ffaa33';
      ctx.fillRect(FIELD.width - 158, 38, 136 * (world.tension / 100), 8);
    }
  }

  function overlay(text, sub) {
    ctx.fillStyle = 'rgba(4,10,16,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f2d27a';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, FIELD.width / 2, FIELD.height / 2 - 20);
    ctx.fillStyle = '#cfd8dc';
    ctx.font = '22px monospace';
    ctx.fillText(sub, FIELD.width / 2, FIELD.height / 2 + 24);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    dock();
    angler();
    if (world.hook.cast) line(world.hook);
    fishList(world);
    hud(world);
    if (world.state === STATE_TITLE) overlay('REEL DEBT', 'Space cast · R reel · B shop · 8 days');
    if (world.state === STATE_SHOP) overlay('SHOP', `money $${world.money} — U rod · B bait · Enter fish`);
    if (world.state === STATE_OVER) overlay(`DAY ${world.day} END`, `worth $${world.dayValue} — Enter next day`);
  };
}
