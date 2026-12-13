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
    g.addColorStop(1, '#0a2a3d');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d9c8a3';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 36);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, 70);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}  \u00a3${world.dayWorth}  Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}`, 20, 30);
    if (world.bite) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText('REEL!', FIELD.width / 2 - 30, 60);
    }
  }

  function title(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast: Space   Reel: R   Shop: B', FIELD.width / 2, 260);
    ctx.fillText('Enter to start', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH: \u00a3${world.dayWorth}`, FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const s = SHOP[key];
      ctx.fillText(`${s.name} \u2014 \u00a3${s.price}`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText('Press U to buy rod, B to buy bait, Enter to fish', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    player();
    if (world.state === STATE_PLAY) {
      if (world.cast) line(world.hookY);
      for (const f of world.fish) fish(f);
      if (world.bite) {
        world.bite.x = ROD.tipX;
        world.bite.y = world.hookY;
        fish(world.bite);
      }
      hud(world);
    } else if (world.state === STATE_TITLE) {
      title(world);
    } else if (world.state === STATE_SHOP) {
      shop(world);
    } else if (world.state === STATE_OVER) {
      ctx.fillStyle = '#e8e8e8';
      ctx.font = '36px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`GAME OVER \u2014 TOTAL \u00a3${world.totalWorth}`, FIELD.width / 2, 300);
      ctx.textAlign = 'left';
    }
  };
}
