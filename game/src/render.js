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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#0a2a3a');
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

  function rod(world) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, FISH.radius, 0, Math.PI * 2);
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
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('!', f.x - 4, f.y - f.size);
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  $${world.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 16, 24);
    ctx.fillText(world.message, 16, FIELD.height - 16);
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, FIELD.height / 2 - 40);
    ctx.font = '18px monospace';
    ctx.fillText('Cast with Space, reel with R, open the shop with B', FIELD.width / 2, FIELD.height / 2 + 10);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    fish(world);
    if (world.cast) rod(world);
    hud(world);
    if (world.state === STATE_TITLE) title();
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 36px monospace';
      ctx.fillText('Day end', FIELD.width / 2, FIELD.height / 2);
      ctx.textAlign = 'left';
    }
  };
}
