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
    g.addColorStop(0, '#1c5d7a');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 12, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 40, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = '#e8e8e8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 5;

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  $${world.money}  Bait:${world.bait}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    if (world.state === STATE_TITLE) {
      ctx.font = '48px monospace';
      ctx.fillText('REEL DEBT', FIELD.width / 2 - 160, FIELD.height / 2);
      ctx.font = '20px monospace';
      ctx.fillText('Press Enter to cast', FIELD.width / 2 - 120, FIELD.height / 2 + 40);
    }
    if (world.state === STATE_SHOP) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#ffd';
      ctx.font = '36px monospace';
      ctx.fillText('Dock Shop', 40, 80);
      ctx.font = '20px monospace';
      let y = 130;
      for (const it of world.shopItems) {
        ctx.fillText(`${it.name} — $${it.price} (pull x${it.pullMul})`, 60, y);
        y += 30;
      }
      ctx.fillText('Press U to buy rod, B to leave', 60, y + 20);
    }
    if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fdd';
      ctx.font = '40px monospace';
      ctx.fillText(`Day ${world.day} worth $${world.dayEarned}`, FIELD.width / 2 - 140, FIELD.height / 2);
      ctx.font = '20px monospace';
      ctx.fillText('Press N to restart', FIELD.width / 2 - 100, FIELD.height / 2 + 40);
    }
  }

  return {
    draw(world) {
      clear();
      water();
      if (world.state !== STATE_TITLE) {
        rod(world);
        for (const f of world.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f);
      }
      hud(world);
    },
  };
}
