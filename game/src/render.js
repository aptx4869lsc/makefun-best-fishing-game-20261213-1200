import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#08131e';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d5c74');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 4);
    }
    ctx.stroke();
  }

  function rodAndLine(world) {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#dfe6ea';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, FISH.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -6);
    ctx.lineTo(-f.size - 10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.15, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud(world) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 24, 34);
    ctx.fillText(`Coins ${world.coins}`, 24, 62);
    ctx.fillText(`Caught ${world.caught}  Value ${world.value}`, 24, 90);
    ctx.fillText(`Rod ${world.rod.name}`, 24, 118);
    if (world.message) ctx.fillText(world.message, 24, FIELD.height - 24);
  }

  function title() {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 320);
    ctx.fillText('Eight days, a dock fee, and a log that tells the truth', FIELD.width / 2, 352);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day - 1} WORTH`, FIELD.width / 2, 140);
    ctx.font = '20px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Caught ${world.caught} fish, value ${world.value} coins`, 120, 210);
    ctx.fillText(`Coins ${world.coins} (dock fee ${6} paid)`, 120, 240);
    ctx.fillText(`Rod: ${world.rod.name}`, 120, 280);
    ctx.fillText('[U] buy rod   [I] buy bait   [B] back out', 120, 360);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.86)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE LAKE IS DONE', FIELD.width / 2, 240);
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${world.caught} fish and banked ${world.value} coins.`, FIELD.width / 2, 310);
    ctx.fillText('[N] run it again', FIELD.width / 2, 360);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    if (world.state === STATE_SHOP) { shop(world); return; }
    rodAndLine(world);
    for (const f of world.fish) fish(f);
    hud(world);
  };
}
