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
    const grad = ctx.createLinearGradient(0, FIELD.waterY, 0, FIELD.height);
    grad.addColorStop(0, '#1a4a6a');
    grad.addColorStop(1, '#0a2030');
    ctx.fillStyle = grad;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = '#2a6a8a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function player() {
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(PLAYER.x - 8, FIELD.waterY - 40, 16, 40);
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.waterY - 30);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function line(world) {
    if (!world.cast) return;
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, world.lineY);
    ctx.stroke();
    ctx.fillStyle = '#888';
    ctx.beginPath();
    ctx.arc(PLAYER.x, world.lineY, FISH.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(world) {
    for (const f of world.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.arc(f.x + f.size * 0.4, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function hud(world) {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '16px monospace';
    ctx.fillText(`Day ${world.day}  Money $${world.money}  ${Math.max(0, Math.ceil(DAY_SECONDS - world.time))}s`, 20, 30);
    if (world.cast && world.biteFish) {
      ctx.fillStyle = '#ffcc00';
      ctx.fillText('BITE! Reel now (R)', 500, 200);
    }
    if (world.hooked) {
      ctx.fillStyle = '#66ff66';
      ctx.fillText('Reel it in!', 500, 200);
    }
  }

  function title() {
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '18px monospace';
    ctx.fillText('Press Enter to start fishing', FIELD.width / 2, 260);
    ctx.fillText('Space: cast  R: reel  B: shop', FIELD.width / 2, 290);
    ctx.textAlign = 'left';
  }

  function shop(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SHOP — Day ${world.day} worth $${world.caught.reduce((s, f) => s + f.kind.value, 0)}`, FIELD.width / 2, 120);
    ctx.font = '18px monospace';
    let y = 180;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key.startsWith('rod') && world.rod === item) || (key.startsWith('bait') && world.bait === item);
      ctx.fillStyle = owned ? '#66ff66' : '#e0e0e0';
      ctx.fillText(`${item.name} — $${item.price} (pull x${item.pullMul || item.biteMul})`, FIELD.width / 2, y);
      y += 30;
    }
    ctx.fillText('U: buy  B: back to water', FIELD.width / 2, y + 20);
    ctx.textAlign = 'left';
  }

  function gameOver(world) {
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e0e0e0';
    ctx.font = '40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEASON OVER', FIELD.width / 2, 200);
    ctx.font = '20px monospace';
    ctx.fillText(`Total worth: $${world.totalWorth}`, FIELD.width / 2, 260);
    ctx.fillText('Press N to restart', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  return function render(world) {
    clear();
    water();
    fish(world);
    player();
    line(world);
    hud(world);
    if (world.state === STATE_TITLE) title();
    if (world.state === STATE_SHOP) shop(world);
    if (world.state === STATE_OVER) gameOver(world);
  };
}
