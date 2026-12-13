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
    g.addColorStop(0, '#1d5f86');
    g.addColorStop(1, '#07202f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6 + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + 6 + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    const hx = world.hook ? world.hook.x : ROD.tipX;
    const hy = world.hook ? world.hook.y : FIELD.waterY + 120;
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hx, hy, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      if (f.state === FISH_STATE.IDLE && f.y < FIELD.waterY) continue;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size, f.y);
      ctx.lineTo(f.x - f.size * 1.7, f.y - f.size * 0.5);
      ctx.lineTo(f.x - f.size * 1.7, f.y + f.size * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#08131e';
      ctx.beginPath();
      ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}`, 20, 30);
    ctx.fillText(`Coins ${world.coins}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}`, 20, 82);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 140, 30);
    if (world.message) ctx.fillText(world.message, 20, FIELD.height - 20);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,16,26,0.92)';
    ctx.fillRect(FIELD.width / 2 - 220, 120, 440, 360);
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 2;
    ctx.strokeRect(FIELD.width / 2 - 220, 120, 440, 360);
    ctx.fillStyle = '#e8f4ff';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 180, 170);
    ctx.font = '18px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2 - 190, 215 + i * 26));
  }

  const HOOK_R = 10;

  return {
    draw(world) {
      clear();
      water();
      rod(world);
      fish(world);
      hud(world);
      if (world.state === STATE_TITLE) {
        panel('REEL DEBT', ['Space cast', 'R reel', 'B shop', '8 days', 'dock fee 8']);
      } else if (world.state === STATE_SHOP) {
        const lines = [`Coins ${world.coins}`, `Rod ${world.rod}  pull x${world.pullMul}`, `Bait ${world.bait}  bite x${world.biteMul}`, '', 'U buy rod', 'B close'];
        panel('SHACK', lines);
      } else if (world.state === STATE_OVER) {
        panel('DAY WORTH', [`Caught ${world.caught} fish`, `Coins ${world.coins}`, `Debt ${world.debt}`, '', 'N next day']);
      }
    },
  };
}
