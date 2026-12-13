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
    g.addColorStop(0, '#123a52');
    g.addColorStop(1, '#071c2a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(180,220,240,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = FIELD.waterY + 30 + i * 90;
      ctx.beginPath();
      for (let x = 0; x <= FIELD.width; x += 24) {
        const yy = y + Math.sin((x + i * 60) * 0.02) * 6;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }

  function dock() {
    ctx.fillStyle = '#4a3320';
    ctx.fillRect(0, FIELD.waterY - 26, 220, 26);
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(20, FIELD.waterY - 70, 14, 44);
    ctx.fillStyle = '#d8c39a';
    ctx.font = '16px monospace';
    ctx.fillText('REEL DEBT — day ' + (world.day ?? 1), 30, FIELD.waterY - 34);
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(60, FIELD.waterY - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(50, FIELD.waterY - 66, 22, 12);
  }

  function line() {
    if (!world.cast) return;
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, world.hookY);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, world.hookY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud() {
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '20px monospace';
    ctx.fillText(`$ ${world.money}`, FIELD.width - 160, 40);
    ctx.fillText(`bait: ${world.bait}`, FIELD.width - 260, 70);
    const left = Math.max(0, Math.ceil(DAY_SECONDS - world.time));
    ctx.fillText(`${left}s`, FIELD.width - 60, 40);
    if (world.message) ctx.fillText(world.message, 240, 40);
  }

  function draw() {
    clear();
    water();
    dock();
    rod();
    line();
    for (const f of world.fish) fish(f);
    hud();
    if (world.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(4,10,18,0.72)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#f0e6c8';
      ctx.font = '64px monospace';
      ctx.fillText('REEL DEBT', 480, 320);
      ctx.font = '22px monospace';
      ctx.fillText('8 days. Cast with Space, reel with R.', 430, 380);
      ctx.fillText('B opens the shop, U upgrades, Enter starts', 400, 420);
    } else if (world.state === STATE_SHOP) {
      ctx.fillStyle = 'rgba(4,10,18,0.66)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#f0e6c8';
      ctx.font = '40px monospace';
      ctx.fillText('SHOP', 80, 140);
      ctx.font = '22px monospace';
      let y = 200;
      for (const key of ['rod', 'rod2', 'rod3']) {
        const s = SHOP[key];
        ctx.fillText(`${s.name} — $${s.price} (pull x${s.pullMul})`, 80, y);
        y += 40;
      }
      for (const key of ['bait', 'bait2', 'bait3']) {
        const s = SHOP[key];
        ctx.fillText(`${s.name} — $${s.price} (bite x${s.biteMul})`, 80, y);
        y += 40;
      }
      ctx.fillText('B or click to close', 80, y + 20);
    } else if (world.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(4,10,18,0.72)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#f0e6c8';
      ctx.font = '44px monospace';
      ctx.fillText(`DAY ${world.day} WORTH $${world.money}`, 420, 300);
      ctx.font = '20px monospace';
      let y = 360;
      for (const row of world.log.slice(-6)) {
        ctx.fillText(row, 380, y);
        y += 30;
      }
      ctx.fillText('N for the next day', 500, y + 30);
    }
  }

  return { draw };
}
