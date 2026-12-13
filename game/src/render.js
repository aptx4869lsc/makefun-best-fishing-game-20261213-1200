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
    g.addColorStop(0, '#1a4a6a');
    g.addColorStop(1, '#0a2030');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 137 + 20) % FIELD.width;
      const y = FIELD.waterY + ((i * 53) % (FIELD.height - FIELD.waterY));
      ctx.fillRect(x, y, 18, 2);
    }
  }

  function dock() {
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, FIELD.waterY - 24, FIELD.width, 24);
    ctx.fillStyle = '#5a3a1a';
    for (let x = 0; x < FIELD.width; x += 60) ctx.fillRect(x, FIELD.waterY - 24, 4, 24);
  }

  function rod() {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x - 40, FIELD.waterY - 20);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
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
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 9;

  function fishList(w) {
    for (const f of w.fish) {
      ctx.fillStyle = f.kind.color;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.size * 0.6, f.size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(f.x - f.size * 0.6, f.y);
      ctx.lineTo(f.x - f.size * 0.9, f.y - f.size * 0.25);
      ctx.lineTo(f.x - f.size * 0.9, f.y + f.size * 0.25);
      ctx.fill();
    }
  }

  function hud(w) {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '18px monospace';
    ctx.fillText(`Day ${w.day}  \u20ac${w.money}  ${w.rod.name} / ${w.bait.name}`, 20, 30);
    if (w.message) ctx.fillText(w.message, 20, 56);
    if (w.bite) {
      ctx.fillStyle = '#d44';
      ctx.fillText('!', w.bite.x, w.bite.y - 20);
    }
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '28px monospace';
    ctx.fillText('Shop — B to close', 40, 80);
    ctx.font = '18px monospace';
    let y = 130;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key.startsWith('rod') && w.rod === item) || (key.startsWith('bait') && w.bait === item);
      ctx.fillText(`${item.name} \u20ac${item.price}${owned ? ' (owned)' : ''}`, 40, y);
      y += 30;
    }
  }

  function title() {
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '48px monospace';
    ctx.fillText('REEL DEBT', 40, 200);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', 40, 250);
    ctx.fillText('Enter to start', 40, 280);
  }

  return function render(w) {
    clear();
    water();
    dock();
    rod();
    fishList(w);
    if (w.hook.active) line(w.hook);
    if (w.state === STATE_TITLE) title();
    else if (w.state === STATE_SHOP) shop(w);
    else hud(w);
  };
}
