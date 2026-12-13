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
    g.addColorStop(1, '#06121c');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(140,200,230,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 8) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 400) * 0.02) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.height - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(world.hookX, world.hookY);
    ctx.stroke();
  }

  function hook() {
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(world.hookX, world.hookY, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const s = f.size;
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(-s * 1.6, -s * 0.5);
    ctx.lineTo(-s * 1.6, s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(s * 0.5, -s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    ctx.fillText(`\$${world.money}`, 20, 56);
    ctx.fillText(`${world.caught} fish  \$${world.dayValue}`, 20, 82);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.strokeStyle = '#3f6f8f';
    ctx.lineWidth = 2;
    ctx.strokeRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 170);
    ctx.font = '18px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 220 + i * 28));
    ctx.textAlign = 'left';
  }

  function draw(world, t) {
    clear();
    water();
    rod();
    world.fish.forEach(fish);
    if (world.cast) hook();
    hud();
    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Enter to start']);
    } else if (world.state === STATE_SHOP) {
      const items = [`Rods: ${SHOP.rod.name} \$${SHOP.rod.price}  ${SHOP.rod2.name} \$${SHOP.rod2.price}  ${SHOP.rod3.name} \$${SHOP.rod3.price}`,
        `Bait: ${SHOP.bait.name} \$${SHOP.bait.price}  ${SHOP.bait2.name} \$${SHOP.bait2.price}  ${SHOP.bait3.name} \$${SHOP.bait3.price}`,
        `Own: ${world.rodName} + ${world.baitName}  (B to close)`];
      panel('SHOP', items);
    } else if (world.state === STATE_OVER) {
      panel('DAY END', [`Caught ${world.caught} fish worth \$${world.dayValue}`, `Dock fee \$${5}  Bank \$${world.money}`, 'N for a new season']);
    }
  }

  return { draw };
}
