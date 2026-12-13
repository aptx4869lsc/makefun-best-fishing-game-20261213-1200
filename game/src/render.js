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
    g.addColorStop(0, '#1b4f6b');
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 130;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, y + Math.sin(x / 60 + i) * 4);
      ctx.stroke();
    }
  }

  function dock() {
    ctx.fillStyle = '#4a3526';
    ctx.fillRect(0, FIELD.waterY - 30, FIELD.width, 30);
    ctx.fillStyle = '#6b4c34';
    for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, FIELD.waterY - 30, 60, 8);
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir, 1);
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -8);
    ctx.lineTo(-f.size - 10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hook() {
    const h = world.hook;
    ctx.strokeStyle = '#c9d6df';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(h.x, h.y);
    ctx.stroke();
    ctx.strokeStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(h.x, h.y, FISH.minSize * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hud() {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY_DAYS}  ${Math.ceil(DAY_SECONDS - world.time)}s`, 20, 30);
    ctx.fillText(`Coins ${world.money}`, 20, 56);
    ctx.fillText(`Bait ${SHOP[world.bait].name}`, 20, 82);
    if (world.bite) {
      ctx.fillStyle = '#ffd166';
      ctx.fillText(`PULL ${Math.round(world.pull)}`, FIELD.width - 160, 40);
    }
  }

  const MAX_DAY_DAYS = 8;

  function shop() {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '40px monospace';
    ctx.fillText('Dock Shop', FIELD.width / 2 - 120, 90);
    ctx.font = '22px monospace';
    let y = 160;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const r = SHOP[key];
      ctx.fillText(`${r.name} — ${r.price}g (pull x${r.pullMul})`, 120, y);
      y += 40;
    }
    y += 20;
    for (const key of ['bait', 'bait2', 'bait3']) {
      const b = SHOP[key];
      ctx.fillText(`${b.name} — ${b.price}g (bite x${b.biteMul})`, 120, y);
      y += 40;
    }
    ctx.fillText('Press B to fish, U to buy bait', 120, y + 30);
  }

  function title() {
    ctx.fillStyle = 'rgba(4,12,20,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', FIELD.width / 2 - 180, FIELD.height / 2 - 40);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '22px monospace';
    ctx.fillText('8 days. Dock fee 10g. Catch fish, pay the loan.', FIELD.width / 2 - 260, FIELD.height / 2 + 20);
    ctx.fillText('Space cast · R reel · B shop · U buy bait', FIELD.width / 2 - 240, FIELD.height / 2 + 56);
  }

  function over() {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = '48px monospace';
    ctx.fillText('LOAN PAID?', FIELD.width / 2 - 150, FIELD.height / 2 - 60);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '24px monospace';
    ctx.fillText(`Total earned ${world.totalEarned}g over ${MAX_DAY_DAYS} days`, FIELD.width / 2 - 200, FIELD.height / 2);
    ctx.fillText(`Caught ${world.caught.length} fish`, FIELD.width / 2 - 130, FIELD.height / 2 + 36);
  }

  let world;

  return function render(w) {
    world = w;
    clear();
    water();
    dock();
    rod();
    for (const f of world.fish) fish(f);
    if (world.hook.cast) hook();
    hud();
    if (world.state === STATE_SHOP) shop();
    else if (world.state === STATE_TITLE) title();
    else if (world.state === STATE_OVER) over();
  };
}
