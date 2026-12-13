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
    g.addColorStop(0, '#1d5f8a');
    g.addColorStop(1, '#0a2a44');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.moveTo(x, FIELD.waterY + 4);
      ctx.lineTo(x + 12, FIELD.waterY + 4);
    }
    ctx.stroke();
  }

  function sky() {
    ctx.fillStyle = '#d9a066';
    ctx.fillRect(0, 0, FIELD.width, FIELD.waterY);
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath();
    ctx.arc(1080, 52, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  function dock() {
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(0, FIELD.waterY - 18, FIELD.width, 18);
    ctx.fillStyle = '#3d2716';
    for (let x = 0; x < FIELD.width; x += 40) ctx.fillRect(x, FIELD.waterY - 18, 4, 18);
  }

  function player() {
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(PLAYER.x - 8, FIELD.waterY - 58, 16, 40);
    ctx.beginPath();
    ctx.arc(PLAYER.x, FIELD.waterY - 66, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x + 10, FIELD.waterY - 58);
    ctx.lineTo(ROD.tipX + 30, ROD.tipY);
    ctx.stroke();
  }

  function line(hookX, hookY) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 30, ROD.tipY);
    ctx.lineTo(hookX, hookY);
    ctx.stroke();
    ctx.fillStyle = '#c9c9c9';
    ctx.beginPath();
    ctx.arc(hookX, hookY, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  function fish(f) {
    const s = f.size;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, s, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - s, f.y);
    ctx.lineTo(f.x - s - s * 0.7, f.y - s * 0.4);
    ctx.lineTo(f.x - s - s * 0.7, f.y + s * 0.4);
    ctx.fill();
    ctx.fillStyle = '#101820';
    ctx.beginPath();
    ctx.arc(f.x + s * 0.5, f.y - s * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#f5f0e6';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day} / ${8}`, 20, 34);
    ctx.fillText(`Coins: ${w.money}`, 20, 60);
    ctx.fillText(`Caught: ${w.caught}`, 20, 86);
    const t = Math.max(0, Math.ceil(w.time));
    ctx.fillText(`Time: ${t}`, 1100, 34);
    if (w.state === STATE_PLAY && w.cast) {
      ctx.fillText(w.hooked ? 'REEL IN (R)' : 'Waiting for a bite...', 500, 34);
    }
  }

  function panel(title, rows) {
    ctx.fillStyle = 'rgba(6,20,32,0.92)';
    ctx.fillRect(240, 120, 800, 480);
    ctx.strokeStyle = '#d9a066';
    ctx.lineWidth = 2;
    ctx.strokeRect(240, 120, 800, 480);
    ctx.fillStyle = '#f5f0e6';
    ctx.font = '28px monospace';
    ctx.fillText(title, 280, 170);
    ctx.font = '20px monospace';
    rows.forEach((r, i) => ctx.fillText(r, 280, 220 + i * 34));
  }

  function shopRows(w) {
    const owned = w.rod === 'rod' ? 0 : w.rod === 'rod2' ? 1 : 2;
    const baitLv = w.bait === 'bait' ? 0 : w.bait === 'bait2' ? 1 : 2;
    return [
      `Money: ${w.money}`,
      `Rods: Cheap | Tackle 40 | Greenheart 120`,
      `Bait: Worms | Crickets 15 | Minnows 45`,
      `[U] buy the next rod   [B] close shop`,
      `Day worth so far: ${dayWorth(w)}`,
    ];
  }

  function draw(w) {
    clear();
    sky();
    water();
    dock();
    player();
    w.fish.forEach((f) => { if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f); });
    if (w.cast) line(w.hookX, w.hookY);
    if (w.hooked) fish(w.hooked);
    hud(w);
    if (w.state === STATE_TITLE) panel('REEL DEBT', ['Cast with SPACE', 'Reel with R', 'Shop with B', 'Press ENTER to start']);
    if (w.state === STATE_SHOP) panel('SHOP', shopRows(w));
    if (w.state === STATE_OVER) panel('GAME OVER', [`You caught ${w.caught} fish worth ${dayWorth(w)} coins`, `Dock fee: ${10}`, `Press ENTER to restart`]);
  }

  return { draw };
}
