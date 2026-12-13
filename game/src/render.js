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
    g.addColorStop(0, '#1b4f72');
    g.addColorStop(1, '#08131e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = FIELD.waterY + 20 + i * 140;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function player() {
    ctx.fillStyle = '#d5dbdb';
    ctx.fillRect(ROD.tipX - 60, 60, 120, 50);
    ctx.strokeStyle = '#aeb6bf';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, 110);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function hook(hook) {
    ctx.strokeStyle = '#e5e8e8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#f4d03f';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 10, f.y - 8);
    ctx.lineTo(f.x - f.size - 10, f.y + 8);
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
    ctx.fillText(`Day ${world.day}/${MAX_DAY_DAY}`, 20, 30);
    ctx.fillText(`Money ${world.money}g`, 20, 56);
    ctx.fillText(`Bait ${world.bait}`, 20, 82);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 160, 30);
    if (world.message) ctx.fillText(world.message, FIELD.width / 2 - 100, FIELD.height - 20);
  }

  const MAX_DAY_DAY = 8;

  function shop(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4d03f';
    ctx.font = '40px monospace';
    ctx.fillText(`Day ${world.day} worth ${world.dayEarned}g`, 200, 120);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#d5dbdb';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const r = SHOP[key];
      const owned = world.rod === r;
      ctx.fillText(`${r.name} — ${r.price}g (pull x${r.pullMul}) ${owned ? '[owned]' : ''}`, 200, y);
      y += 34;
    }
    for (const key of ['bait', 'bait2', 'bait3']) {
      const b = SHOP[key];
      ctx.fillText(`${b.name} — ${b.price}g (bite x${b.biteMul})`, 200, y);
      y += 34;
    }
    ctx.fillText(`Dock fee paid. Money ${world.money}g. Press Enter for day ${world.day + 1}.`, 200, y + 20);
  }

  function title() {
    ctx.fillStyle = '#f4d03f';
    ctx.font = '64px monospace';
    ctx.fillText('REEL DEBT', 420, 300);
    ctx.fillStyle = '#d5dbdb';
    ctx.font = '22px monospace';
    ctx.fillText('Eight days. Dock fee every night. Cast with Space, reel with R.', 300, 360);
    ctx.fillText('Press Enter to start.', 560, 400);
  }

  function over(world) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f4d03f';
    ctx.font = '48px monospace';
    ctx.fillText('The season is over', 380, 260);
    ctx.font = '22px monospace';
    ctx.fillStyle = '#d5dbdb';
    let y = 330;
    ctx.fillText(`Caught ${world.caught.length} fish, earned ${world.money}g.`, 380, y);
    y += 40;
    for (const c of world.caught.slice(-8)) {
      ctx.fillText(`${c.name} ${c.size}cm +${c.value}g`, 380, y);
      y += 30;
    }
    ctx.fillText('Press Enter to fish again.', 560, y + 20);
  }

  return function render(world) {
    clear();
    if (world.state === STATE_TITLE) { title(); return; }
    if (world.state === STATE_SHOP) { water(); shop(world); return; }
    if (world.state === STATE_OVER) { over(world); return; }
    water();
    player();
    for (const f of world.fish) fish(f);
    if (world.hook.cast) hook(world.hook);
    hud(world);
  };
}
