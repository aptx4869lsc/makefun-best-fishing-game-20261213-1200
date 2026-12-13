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
    g.addColorStop(0, '#1d5b7a');
    g.addColorStop(1, '#0a2a3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 6);
      ctx.lineTo(x + 12, FIELD.waterY + 2);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(0, FIELD.waterY - 40, 220, 40);
    ctx.fillStyle = '#7a5430';
    ctx.fillRect(20, FIELD.waterY - 120, 14, 80);
  }

  function angler() {
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(150, FIELD.waterY - 96, 18, 56);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(140, FIELD.waterY - 104, 38, 12);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(168, FIELD.waterY - 96);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line() {
    if (!world.hook.cast) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hook.x, world.hook.y);
    ctx.stroke();
    ctx.fillStyle = '#ddd';
    ctx.beginPath();
    ctx.arc(world.hook.x, world.hook.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const k = FISH_KINDS[f.kind];
    ctx.fillStyle = k.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  ${Math.ceil(world.time)}s`, 24, 32);
    ctx.fillText(`Money ${world.money}  Bait ${world.bait}  Caught ${world.caught}`, 24, 58);
    ctx.fillText(`Rod: ${world.rod.name}  Bait: ${world.baitKind.name}`, 24, 84);
  }

  function title(world) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px serif';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 300);
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. A dock fee every dawn. Pay it off.', FIELD.width / 2, 360);
    ctx.fillText('Space casts · R reels · B shop', FIELD.width / 2, 400);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(360, 140, 720, 520);
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 34px serif';
    ctx.fillText('Tackle Shop', 400, 200);
    ctx.font = '20px monospace';
    let y = 250;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const r = SHOP[key];
      ctx.fillText(`${r.name} — ${r.price}g (pull x${r.pullMul})`, 400, y);
      y += 34;
    }
    y += 10;
    for (const key of ['bait', 'bait2', 'bait3']) {
      const b = SHOP[key];
      ctx.fillText(`${b.name} — ${b.price}g (x${b.bites} bites)`, 400, y);
      y += 34;
    }
    ctx.fillStyle = '#9fd3ff';
    ctx.fillText(`Money ${world.money}g`, 400, 600);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(240, 160, 960, 480);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px serif';
    ctx.textAlign = 'center';
    ctx.fillText('The lake is iced over', FIELD.width / 2, 260);
    ctx.font = '22px monospace';
    ctx.fillText(`Caught ${world.caught} fish · Day worth ${world.value}g`, FIELD.width / 2, 330);
    for (let i = 0; i < world.log.length; i++) {
      ctx.fillText(world.log[i], FIELD.width / 2, 380 + i * 28);
    }
    ctx.fillText('Press N for a new season', FIELD.width / 2, 600);
    ctx.textAlign = 'left';
  }

  const world = { hook: { cast: false, x: 0, y: 0, depth: 0 } };

  return {
    draw(w) {
      clear();
      water();
      dock();
      angler();
      line();
      for (const f of w.fish) fish(f);
      hud(w);
      if (w.state === STATE_TITLE) title(w);
      else if (w.state === STATE_SHOP) shop(w);
      else if (w.state === STATE_OVER) over(w);
    },
  };
}
