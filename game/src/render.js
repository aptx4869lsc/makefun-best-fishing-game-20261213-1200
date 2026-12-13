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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.strokeStyle = '#d7ccc8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, 90);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#f5f5f5';
    ctx.beginPath();
    ctx.arc(PLAYER.x - 40, 70, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, FIELD.waterY + hook.depth);
    ctx.stroke();
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(hook.x, FIELD.waterY + hook.depth, FISH.radius, 0, Math.PI * 2);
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
      ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.4);
      ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.4);
      ctx.closePath();
      ctx.fill();
      if (f.state === FISH_STATE.BITING) {
        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.fillText('!', f.x - 4, f.y - f.size);
      }
    }
  }

  function hud(world) {
    ctx.fillStyle = '#eceff1';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.floor(world.time)}s`, 20, 30);
    ctx.fillText(`\u00A3${world.money}  bait ${world.bait}`, 20, 56);
    ctx.fillText(`rod ${world.rod.name}`, 20, 82);
    ctx.fillText(`caught ${world.caught.length}  \u00A3${world.total}`, FIELD.width - 260, 30);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(340, 200, 760, 400);
    ctx.strokeStyle = '#80cbc4';
    ctx.lineWidth = 2;
    ctx.strokeRect(340, 200, 760, 400);
    ctx.fillStyle = '#80cbc4';
    ctx.font = '28px monospace';
    ctx.fillText(title, 380, 250);
    ctx.fillStyle = '#eceff1';
    ctx.font = '18px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 380, 300 + i * 28));
  }

  return function render(world) {
    clear();
    water();
    fishList(world);
    player();
    if (world.hook.cast) line(world.hook);
    if (world.state === STATE_PLAY) hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Space cast', 'R reel', 'B shop', '8 days', 'dock fee \u00A35/day']);
    }
    if (world.state === STATE_SHOP) {
      panel('SHOP', [
        `rod2 Tackle \u00A340 (pull x1.35)`,
        `rod3 Copper \u00A3120 (pull x1.8)`,
        `worms \u00A32  grubs \u00A35`,
        `U buy  B close`,
      ]);
    }
    if (world.state === STATE_OVER) {
      panel('DAY WORTH', [
        `days ${world.day}`,
        `caught ${world.caught.length}`,
        `total \u00A3${world.total}`,
        `money \u00A3${world.money}`,
        'Enter restart',
      ]);
    }
  };
}
