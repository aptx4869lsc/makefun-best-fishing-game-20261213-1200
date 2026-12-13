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
    g.addColorStop(0, '#1d5f7a');
    g.addColorStop(1, '#0a2b38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 600) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(0, FIELD.waterY - 34, FIELD.width, 34);
    ctx.fillStyle = '#7a5230';
    for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x, FIELD.waterY - 34, 20, 34);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(PLAYER.x - 26, FIELD.waterY - 78, 52, 44);
    ctx.fillStyle = '#3a2a18';
    ctx.fillRect(PLAYER.x - 30, FIELD.waterY - 84, 60, 8);
  }

  function rodLine(world) {
    const tip = { x: ROD.tipX, y: ROD.tipY };
    const hook = world.hook;
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 60);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();
    ctx.fillStyle = '#c8c8c8';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 5;

  function fish(world) {
    for (const f of world.fish) {
      const s = f.size;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y);
      ctx.lineTo(f.x - s * 1.7, f.y - s * 0.5);
      ctx.lineTo(f.x - s * 1.7, f.y + s * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#08131e';
      ctx.beginPath();
      ctx.arc(f.x + s * 0.5, f.y - s * 0.1, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`$ ${world.money}  bait ${world.bait}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}  Debt $${world.debt}`, 20, 82);
    if (world.state === STATE_PLAY) {
      ctx.fillText('Space cast  R reel  B shop  U buy rod', 20, FIELD.height - 20);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,18,0.9)';
    ctx.fillRect(FIELD.width / 2 - 260, 120, 520, 40 + lines.length * 28);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(FIELD.width / 2 - 260, 120, 520, 40 + lines.length * 28);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '22px monospace';
    ctx.fillText(title, FIELD.width / 2 - 240, 156);
    ctx.font = '16px monospace';
    lines.forEach((ln, i) => ctx.fillText(ln, FIELD.width / 2 - 240, 190 + i * 28));
  }

  function draw(world) {
    clear();
    water();
    dock();
    fish(world);
    if (world.cast) rodLine(world);
    hud(world);
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Eight days. Cast, hook, reel.', 'Pay the dock fee each night.', 'Space to start']);
    } else if (world.state === STATE_SHOP) {
      const items = [`Rod: ${SHOP.rod2.name} $${SHOP.rod2.price} (pull x${SHOP.rod2.pullMul})`, `Bait: ${SHOP.bait2.name} $${SHOP.bait2.price} (bite x${SHOP.bait2.biteMul})`, `Bait: ${SHOP.bait3.name} $${SHOP.bait3.price} (bite x${SHOP.bait3.biteMul})`, `Money $${world.money}  B to leave`];
      panel('SHOP', items);
    } else if (world.state === STATE_OVER) {
      panel('DAY WORTH', [`Caught ${world.caught} fish worth $${world.dayValue}`, `Dock fee $${DOCK_FEE}`, `Net $${world.dayValue - DOCK_FEE}`, `Total $${world.money}`, `N for a new run`]);
    }
  }

  return { draw };
}
