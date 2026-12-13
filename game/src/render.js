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
    g.addColorStop(0, '#1b6ca8');
    g.addColorStop(1, '#0a2a4a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) * 0.05) * 3);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(0, 0, FIELD.width, FIELD.waterY);
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(0, FIELD.waterY - 8, FIELD.width, 8);
    ctx.fillStyle = '#d7ccc8';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('REEL DEBT', 24, 44);
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}   $${world.money}   ${Math.ceil(DAY_SECONDS - world.time)}s`, 24, 72);
  }

  function hook() {
    const h = world.hook;
    if (!h.cast) return;
    ctx.strokeStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, FIELD.waterY + h.depth);
    ctx.stroke();
    ctx.fillStyle = '#eceff1';
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY + h.depth, HOOK.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.vx >= 0 ? 1 : -1, 1);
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
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function rod() {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 30, FIELD.waterY - 4);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  function reelBar() {
    if (!world.bite) return;
    const w = 220, x = PLAYER.x - w / 2, y = FIELD.waterY - 40;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(x, y, w, 14);
    ctx.fillStyle = '#7cb342';
    ctx.fillRect(x, y, w * Math.min(1, world.reelPct), 14);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(x, y, w, 14);
  }

  function message() {
    if (!world.message) return;
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, FIELD.width / 2, FIELD.height - 24);
    ctx.textAlign = 'left';
  }

  function title() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 220);
    ctx.font = '20px monospace';
    ctx.fillText('Eight days. One dock fee. Cast (Space), reel (R).', FIELD.width / 2, 280);
    ctx.fillText('Press Enter to fish.', FIELD.width / 2, 320);
    ctx.textAlign = 'left';
  }

  function shop() {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px monospace';
    ctx.fillText('THE SHOP', 80, 90);
    ctx.font = '20px monospace';
    let y = 150;
    for (const key of ['rod', 'rod2', 'rod3']) {
      const r = SHOP[key];
      ctx.fillText(`${r.name} — $${r.price} — pull x${r.pullMul}`, 80, y);
      y += 40;
    }
    for (const key of ['bait', 'bait2', 'bait3']) {
      const b = SHOP[key];
      ctx.fillText(`${b.name} — $${b.price} — bite x${b.biteMul}`, 80, y);
      y += 40;
    }
    ctx.fillText(`Bank: $${world.money}`, 80, y + 20);
    ctx.fillText('Press B to close.', 80, y + 60);
  }

  function over() {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEASON OVER', FIELD.width / 2, 200);
    ctx.font = '22px monospace';
    ctx.fillText(`You caught ${world.caught.length} fish and banked $${world.money}.`, FIELD.width / 2, 260);
    ctx.fillText('Press N to fish again.', FIELD.width / 2, 320);
    ctx.textAlign = 'left';
  }

  const world = { day: 1, money: 0, hook: { cast: false, depth: 0 }, bite: null, reelPct: 0, message: '', caught: [] };

  return {
    draw(w) {
      world.day = w.day; world.money = w.money; world.hook = w.hook;
      world.bite = w.bite; world.reelPct = w.reelPct; world.message = w.message;
      world.caught = w.caught;
      clear();
      if (w.state === STATE_TITLE) { water(); dock(); title(); return; }
      if (w.state === STATE_SHOP) { shop(); return; }
      if (w.state === STATE_OVER) { water(); dock(); over(); return; }
      water(); dock(); rod(); hook(); reelBar();
      for (const f of w.fish) fish(f);
      message();
    },
  };
}
