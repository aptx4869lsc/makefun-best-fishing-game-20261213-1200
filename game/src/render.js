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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) / 40) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(PLAYER.x - 14, 60, 28, 40);
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, 70);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = '#cfd8dc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 30, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#90a4ae';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const kind = FISH_KINDS[f.kind];
    ctx.fillStyle = kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, kind.size, kind.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - kind.size, f.y);
    ctx.lineTo(f.x - kind.size * 1.6, f.y - kind.size * 0.4);
    ctx.lineTo(f.x - kind.size * 1.6, f.y + kind.size * 0.4);
    ctx.fill();
    ctx.fillStyle = '#10202a';
    ctx.beginPath();
    ctx.arc(f.x + kind.size * 0.5, f.y - kind.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${8}  ${Math.max(0, Math.ceil(w.time))}s`, 20, 30);
    ctx.fillText(`\$${w.money}  bait ${w.bait}  catch ${w.caught}`, 20, 56);
    ctx.fillText(`rod: ${SHOP[w.rodKey].name}  bait: ${SHOP[w.baitKey].name}`, 20, 82);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,18,0.9)';
    ctx.fillRect(FIELD.width / 2 - 220, 200, 440, 300);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(FIELD.width / 2 - 220, 200, 440, 300);
    ctx.fillStyle = '#e8d9b0';
    ctx.font = '26px monospace';
    ctx.fillText(title, FIELD.width / 2 - 190, 250);
    ctx.font = '18px monospace';
    lines.forEach((t, i) => ctx.fillText(t, FIELD.width / 2 - 190, 290 + i * 26));
  }

  function draw(world, input) {
    clear();
    water();
    player();
    if (world.hook.cast) line(world.hook);
    for (const f of world.fish) fish(f);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Upgrade: U', 'Start: Enter']);
    } else if (world.state === STATE_SHOP) {
      panel('DOCK SHOP', [
        `Rods: Cheap 0 / Tackle 40 / Greenheart 120`,
        `Bait: Worms 2 / Crickets 5 / Minnows 12`,
        `Dock fee: \$${3}   Press U to buy`,
      ]);
    } else if (world.state === STATE_OVER) {
      panel('DAY WORTH', [
        `Caught ${world.caught} fish, \$${world.dayEarned}`,
        `Dock fee \$${3}, net \$${world.dayEarned - 3}`,
        `Total \$${world.money}`,
        `Press N for a new season`,
      ]);
    }
  }

  return { draw };
}
