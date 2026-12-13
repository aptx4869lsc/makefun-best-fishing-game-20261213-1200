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
    g.addColorStop(0, '#1b6f8a');
    g.addColorStop(1, '#0a2f42');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function rod(world) {
    ctx.strokeStyle = '#c9a06a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 30, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function line(world) {
    if (!world.hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const kind = FISH_KINDS[f.kindIndex];
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, kind.size, kind.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - kind.size, f.y);
    ctx.lineTo(f.x - kind.size * 1.6, f.y - kind.size * 0.4);
    ctx.lineTo(f.x - kind.size * 1.6, f.y + kind.size * 0.4);
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}`, 20, 30);
    ctx.fillText(`Coins ${world.money}`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Catch ${world.caught}`, 20, 108);
    const t = Math.max(0, Math.ceil(DAY_SECONDS - world.time));
    ctx.fillText(`Time ${t}`, FIELD.width - 120, 30);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space cast · R reel · B shop', FIELD.width / 2 - 130, FIELD.height - 20);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(8,19,30,0.92)';
    ctx.fillRect(FIELD.width / 2 - 220, 120, 440, 360);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(FIELD.width / 2 - 220, 120, 440, 360);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 80, 170);
    ctx.font = '18px monospace';
    lines.forEach((l, i) => ctx.fillText(l, FIELD.width / 2 - 190, 220 + i * 28));
  }

  function draw(world) {
    clear();
    water();
    rod(world);
    line(world);
    world.fish.forEach(fish);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Eight days on the water.', 'Cast, hook, reel, sell.', 'Space to start']);
    } else if (world.state === STATE_SHOP) {
      panel('DOCK SHOP', [`Rod: ${SHOP.rod2.name} — 40 coins`, `Bait: ${SHOP.bait2.name} — 5 coins`, 'B close · U buy']);
    } else if (world.state === STATE_OVER) {
      panel('DAY END', [`Caught ${world.caught}`, `Earned ${world.dayEarn}`, 'N next day']);
    }
  }

  return { draw };
}
