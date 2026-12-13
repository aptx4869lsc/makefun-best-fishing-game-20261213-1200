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
    g.addColorStop(0, '#1d5c7a');
    g.addColorStop(1, '#08222f');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.waterY);
    ctx.lineTo(FIELD.width, FIELD.waterY);
    ctx.stroke();
  }

  function rod() {
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(PLAYER.x, FIELD.height - 60);
    ctx.lineTo(ROD.tipX, ROD.tipY);
    ctx.stroke();
    ctx.fillStyle = '#3b2a1a';
    ctx.fillRect(PLAYER.x - 14, FIELD.height - 70, 28, 40);
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d0d0d0';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, FISH.radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function fish(f) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.x - f.size, f.y);
    ctx.lineTo(f.x - f.size * 1.7, f.y - f.size * 0.5);
    ctx.lineTo(f.x - f.size * 1.7, f.y + f.size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.x + f.size * 0.5, f.y - f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function hud(w) {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText(`Day ${w.day}/${8}  ${Math.ceil(w.time)}s`, 20, 30);
    ctx.fillText(`$ ${w.money}`, 20, 56);
    ctx.fillText(`Bait ${w.bait}`, 20, 82);
    if (w.state === STATE_PLAY && w.hook.cast) {
      ctx.fillText(`Tension ${Math.round(w.hook.tension)}`, 20, 108);
    }
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,12,18,0.92)';
    ctx.fillRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 2;
    ctx.strokeRect(FIELD.width / 2 - 260, 120, 520, 360);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '28px monospace';
    ctx.fillText(title, FIELD.width / 2 - 230, 170);
    ctx.font = '18px monospace';
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2 - 230, 210 + i * 26));
  }

  function draw(w) {
    clear();
    water();
    rod();
    w.fish.forEach((f) => { if (f.state !== FISH_STATE.IDLE || f.y > FIELD.waterY) fish(f); });
    if (w.hook.cast) line(w.hook);
    if (w.hook.fish) fish(w.hook.fish);
    hud(w);
    if (w.state === STATE_TITLE) {
      panel('REEL DEBT', ['Cast: Space', 'Reel: R', 'Shop: B', 'Upgrade: U', 'Enter to start']);
    } else if (w.state === STATE_SHOP) {
      panel('DOCK SHOP', [
        `Tackle Rod  $40  (pull x1.35)`,
        `Copper Rod  $120 (pull x1.8)`,
        `Crickets    $5   (bite x1.6)`,
        `Minnows     $12  (bite x2.4)`,
        `B: buy rod  U: buy bait`,
      ]);
    } else if (w.state === STATE_OVER) {
      panel('DEBT COLLECTED', [
        `You caught ${w.caught} fish worth $${w.dayValue}`,
        `Dock fee $${10} leaves you $${Math.max(0, w.money - 10)}`,
        `Press N for a new run`,
      ]);
    }
  }

  return { draw };
}
