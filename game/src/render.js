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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 30 + Math.sin(Date.now() / 600 + i) * 4;
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
  }

  function rod() {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#c0a060';
    ctx.beginPath();
    ctx.arc(ROD.tipX, ROD.tipY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFish(f) {
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size - 8, f.y - 6);
    ctx.lineTo(f.x - f.size - 8, f.y + 6);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${world.day}/${MAX_DAY}  Money ${world.money}  Bait ${world.bait}`, 20, 30);
    ctx.fillText(`${world.rod.name} + ${world.baitKind.name}`, 20, 54);
    if (world.message) ctx.fillText(world.message, 20, 78);
    ctx.fillText(`Time ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, FIELD.width - 120, 30);
  }

  function title() {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Cast: Space   Reel: R   Shop: B   Start: Enter', FIELD.width / 2, 260);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${world.day} WORTH`, FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 170;
    for (const c of world.dayLog) {
      ctx.fillText(`${c.name} +${c.value}`, FIELD.width / 2, y);
      y += 26;
    }
    ctx.fillText(`Dock fee: -${DOCK_FEE}`, FIELD.width / 2, y + 10);
    ctx.fillText(`Next day: Enter`, FIELD.width / 2, y + 50);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('OUT OF MONEY', FIELD.width / 2, 300);
    ctx.font = '20px monospace';
    ctx.fillText(`You survived ${world.day - 1} days`, FIELD.width / 2, 350);
    ctx.fillText('Restart: Enter', FIELD.width / 2, 390);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    if (world.state === STATE_TITLE) { title(); return; }
    rod();
    for (const f of world.fish) if (f.state === FISH_STATE.IDLE) drawFish(f);
    if (world.hook.cast) line(world.hook);
    if (world.bite) drawFish(world.bite);
    hud(world);
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  };
}
