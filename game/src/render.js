import { FIELD, FISH, PLAYER, ROD, SHOP, DAY_SECONDS } from './config.js';
import { FISH_STATE, STATE_OVER, STATE_PLAY, STATE_SHOP, STATE_TITLE } from './world.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';

  function clear() {
    ctx.fillStyle = '#0a1420';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function water() {
    const g = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    g.addColorStop(0, '#1d4e6b');
    g.addColorStop(1, '#0a1420');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d7ccc8';
    ctx.fillRect(ROD.tipX - 60, FIELD.waterY - 40, 120, 40);
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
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
    ctx.fill();
    ctx.fillStyle = '#10202a';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(world) {
    ctx.fillStyle = '#eceff1';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${6}  Money $${world.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 34);
    if (world.message) ctx.fillText(world.message, 20, 64);
    ctx.fillText(`Rod: ${world.rod.name}  Bait: ${world.bait.name}`, 20, FIELD.height - 20);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(10,20,32,0.92)';
    ctx.fillRect(280, 140, 720, 440);
    ctx.strokeStyle = '#4dd0e1';
    ctx.strokeRect(280, 140, 720, 440);
    ctx.fillStyle = '#4dd0e1';
    ctx.font = '28px monospace';
    ctx.fillText(title, 320, 200);
    ctx.fillStyle = '#eceff1';
    ctx.font = '18px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 320, 250 + i * 30));
  }

  return function render(world) {
    clear();
    water();
    player();
    for (const f of world.fish) if (f.state !== FISH_STATE.HOOKED) fish(f);
    if (world.hook.active) line(world.hook);
    if (world.bite) fish(world.bite);
    hud(world);

    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Upgrade: U', '', 'Six days. Dock fee every night.', 'Catch enough to stay afloat.']);
    } else if (world.state === STATE_SHOP) {
      const items = [SHOP.rod2, SHOP.rod3, SHOP.bait2, SHOP.bait3];
      panel(`Shop — Day ${world.day}`, items.map((it, i) => `[${i + 1}] ${it.name} — $${it.price} (${it.pullMul ? 'pull x' + it.pullMul : 'bite x' + it.biteMul})`).concat(['', 'B: back out']));
    } else if (world.state === STATE_OVER) {
      panel('OUT OF DEBT', [`Days survived: ${world.day - 1}`, `Caught: ${world.caught.length} fish`, `Total: $${world.money}`, '', 'N: restart']);
    }
  };
}
