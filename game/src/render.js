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
    g.addColorStop(0, '#1b6f8c');
    g.addColorStop(1, '#06202e');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 16) {
      const y = FIELD.waterY + Math.sin((x + performance.now() / 600) * 0.05) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 40);
    ctx.quadraticCurveTo(PLAYER.x + 30, ROD.tipY + 40, ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, ROD.tipY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(PLAYER.x, hookY);
    ctx.stroke();
    ctx.fillStyle = '#d33';
    ctx.beginPath();
    ctx.arc(PLAYER.x, hookY, 5, 0, Math.PI * 2);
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
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s * 0.5, -s * 0.1, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function hud(w) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}  ${Math.ceil(w.time)}s`, 20, 30);
    ctx.fillText(`\$${w.money}`, 20, 56);
    ctx.fillText(`Caught: ${w.caught}  Escaped: ${w.escaped}`, 20, 82);
    if (w.state === STATE_PLAY && w.cast) {
      ctx.fillText('R: reel   C: cast', FIELD.width - 220, 30);
    }
  }

  function title(w) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REEL DEBT', FIELD.width / 2, 200);
    ctx.font = '22px monospace';
    ctx.fillText('Cast, reel, pay the dock fee. Survive 8 days.', FIELD.width / 2, 250);
    ctx.fillText('Enter to start', FIELD.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function shop(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 40px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DAY ${w.day} SHOP — \$${w.money}`, FIELD.width / 2, 80);
    ctx.textAlign = 'left';
    ctx.font = '20px monospace';
    let y = 130;
    for (const key of ['rod', 'rod2', 'rod3', 'bait', 'bait2', 'bait3']) {
      const item = SHOP[key];
      const owned = (key[0] === 'r' ? w.rod : w.bait) === key;
      const label = `${item.name} — \$${item.price}${owned ? ' (owned)' : ''}`;
      ctx.fillStyle = owned ? '#888' : '#fff';
      ctx.fillText(label, 200, y);
      y += 34;
    }
    ctx.fillStyle = '#9be';
    ctx.fillText('U: buy selected   B: fish', 200, y + 20);
  }

  function over(w) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = '#f55';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOAT SOLD', FIELD.width / 2, 200);
    ctx.fillStyle = '#fff';
    ctx.font = '22px monospace';
    ctx.fillText(`You made it to day ${w.day}.`, FIELD.width / 2, 250);
    ctx.fillText(`Caught ${w.caught} fish, escaped ${w.escaped}.`, FIELD.width / 2, 280);
    ctx.fillText(`Day was worth \$${dayWorth(w)}`, FIELD.width / 2, 310);
    ctx.fillText('N: restart', FIELD.width / 2, 350);
    ctx.textAlign = 'left';
  }

  return {
    draw(w, input) {
      clear();
      water();
      if (w.state === STATE_TITLE) { title(w); return; }
      if (w.state === STATE_SHOP) { shop(w); return; }
      if (w.state === STATE_OVER) { over(w); return; }
      rod();
      if (w.cast) line(w.hookY);
      for (const f of w.fish) fish(f);
      hud(w);
    },
  };
}
