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
    g.addColorStop(0, '#1b6ca8');
    g.addColorStop(1, '#062033');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      const y = FIELD.waterY + 20 + i * 60;
      ctx.moveTo(0, y);
      for (let x = 0; x <= FIELD.width; x += 40) {
        ctx.lineTo(x, y + Math.sin((x + i * 90) * 0.02) * 4);
      }
      ctx.stroke();
    }
  }

  function dock() {
    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(0, FIELD.waterY - 24, 220, 24);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(20, FIELD.waterY - 60, 14, 40);
    ctx.fillRect(180, FIELD.waterY - 60, 14, 40);
  }

  function player() {
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 40, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(ROD.tipX, hookY, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      const s = f.size;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, s, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - s, f.y);
      ctx.lineTo(f.x - s * 1.6, f.y - s * 0.4);
      ctx.lineTo(f.x - s * 1.6, f.y + s * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${world.day}/${8}  ${Math.ceil(world.timeLeft)}s`, 24, 34);
    ctx.fillText(`\$${world.money}`, 24, 62);
    ctx.fillText(`Caught: ${world.caught}`, 24, 90);
    if (world.state === STATE_PLAY) {
      ctx.fillText(`Line: ${world.hookY.toFixed(0)}`, FIELD.width - 160, 34);
      if (world.biteTimer > 0) {
        ctx.fillStyle = '#ffd23f';
        ctx.fillText('BITE! reel now', FIELD.width / 2 - 60, 150);
      }
    }
  }

  function title() {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', FIELD.width / 2, 320);
    ctx.fillText('8 days to pay off the dock', FIELD.width / 2, 352);
    ctx.fillText('Press Enter to fish', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SHOP', FIELD.width / 2, 140);
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    let y = 210;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'license']) {
      const item = SHOP[key];
      const owned = world.owned[key];
      ctx.fillText(`${item.name} — \$${item.price} ${owned ? '(owned)' : ''}`, FIELD.width / 2, y);
      y += 34;
    }
    ctx.fillText(`Day worth: \$${dayWorth(world)}`, FIELD.width / 2, y + 20);
    ctx.fillText('B: leave shop   U: buy rod', FIELD.width / 2, y + 60);
    ctx.textAlign = 'left';
  }

  function over(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE DOCK WINS', FIELD.width / 2, 260);
    ctx.fillStyle = '#fff';
    ctx.font = '24px monospace';
    ctx.fillText(`You caught ${world.caught} fish and paid \$${world.paid}`, FIELD.width / 2, 320);
    ctx.fillText(`Final money: \$${world.money}`, FIELD.width / 2, 356);
    ctx.fillText('Press N to restart', FIELD.width / 2, 420);
    ctx.textAlign = 'left';
  }

  function draw(world) {
    clear();
    water();
    dock();
    fish(world);
    player();
    if (world.cast) line(world.hookY);
    hud(world);
    if (world.state === STATE_TITLE) title();
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) over(world);
  }

  return { draw };
}
