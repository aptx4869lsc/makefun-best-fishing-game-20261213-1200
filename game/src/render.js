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
    g.addColorStop(1, '#0a2233');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + Math.sin(x / 40) * 3);
      ctx.lineTo(x + 12, FIELD.waterY + Math.sin((x + 12) / 40) * 3);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a06b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#3b2a1a';
    ctx.fillRect(PLAYER.x - 60, FIELD.height - 70, 40, 20);
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.6, f.y - f.size * 0.5);
    ctx.lineTo(f.x - f.size * 1.6, f.y + f.size * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`Coins ${world.coins}`, 20, 56);
    ctx.fillText(`Caught ${world.caught}`, 20, 82);
    ctx.fillText(`Bait ${world.bait}`, 20, 108);
    ctx.fillText(`Rod ${SHOP[world.rod].name}`, 20, 134);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(FIELD.width / 2 - 260, 200, 520, 300);
    ctx.strokeStyle = '#7fb3d5';
    ctx.strokeRect(FIELD.width / 2 - 260, 200, 520, 300);
    ctx.fillStyle = '#ffd166';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 230, 250);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '18px monospace';
    lines.forEach((t, i) => ctx.fillText(t, FIELD.width / 2 - 230, 290 + i * 26));
  }

  function draw(world) {
    clear();
    water();
    rod();
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast with SPACE', 'Reel with R', 'Shop with B', 'Press ENTER to fish']);
      return;
    }
    if (world.state === STATE_OVER) {
      panel('THE DOCK WINS', [`Days fished: ${world.day}`, `Fish caught: ${world.caught}`, `Coins left: ${world.coins}`, 'Press N for a new run']);
      return;
    }
    if (world.state === STATE_SHOP) {
      const items = [`Rod: ${SHOP[world.rod].name}`, `Bait: ${SHOP[world.bait].name}`, '', 'B: buy rod  U: buy bait', 'B: leave shop'];
      panel('SHOP', items);
      return;
    }
    for (const f of world.fish) if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f);
    if (world.cast) line(world.hookX, world.hookY);
    hud(world);
  }

  function statusText(world) {
    if (world.state === STATE_PLAY) return `Reel Debt — day ${world.day}, ${world.coins} coins, ${world.caught} fish`;
    if (world.state === STATE_SHOP) return 'Shop open — B buys, B again leaves';
    if (world.state === STATE_TITLE) return 'Reel Debt — press Enter';
    return `Run over — ${world.caught} fish, ${world.coins} coins`;
  }

  return { draw, statusText };
}
