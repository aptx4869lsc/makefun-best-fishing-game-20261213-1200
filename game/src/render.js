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
    g.addColorStop(1, '#0a2b3a');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05 + Date.now() * 0.002) * 3);
    }
    ctx.stroke();
  }

  function dock() {
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(0, FIELD.waterY - 26, FIELD.width, 26);
    ctx.fillStyle = '#7a5433';
    for (let x = 0; x < FIELD.width; x += 60) ctx.fillRect(x, FIELD.waterY - 26, 40, 26);
    ctx.fillStyle = '#3a2716';
    ctx.fillRect(0, FIELD.waterY - 4, FIELD.width, 4);
  }

  function angler() {
    ctx.fillStyle = '#e8e3d8';
    ctx.fillRect(ROD.tipX - 60, FIELD.waterY - 90, 34, 64);
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(ROD.tipX - 60, FIELD.waterY - 90, 34, 18);
    ctx.fillStyle = '#2b2b2b';
    ctx.fillRect(ROD.tipX - 52, FIELD.waterY - 26, 18, 26);
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX - 40, FIELD.waterY - 70);
    ctx.lineTo(ROD.tipX + 10, FIELD.waterY - 120);
    ctx.stroke();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.fillStyle = f.kind.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -f.size * 0.5);
    ctx.lineTo(-f.size - 10, f.size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.1, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function line(hook) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX + 10, FIELD.waterY - 120);
    ctx.lineTo(hook.x, hook.y);
    ctx.stroke();
    ctx.fillStyle = '#d9d9d9';
    ctx.beginPath();
    ctx.arc(hook.x, hook.y, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 6;

  function hud(world) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '/' + 8, 24, 34);
    ctx.fillText('Coins ' + world.money, 24, 62);
    ctx.fillText('Bait ' + world.bait + ' (' + world.baitKind + ')', 24, 90);
    ctx.fillText('Caught ' + world.caught, 24, 118);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', FIELD.width - 160, 34);
    ctx.fillText('Rod: ' + world.rod.name, FIELD.width - 260, 62);
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(world.message, 24, FIELD.height - 24);
  }

  function panel(title, lines) {
    ctx.fillStyle = 'rgba(4,16,24,0.86)';
    ctx.fillRect(360, 180, 720, 440);
    ctx.strokeStyle = '#3f7f9a';
    ctx.lineWidth = 2;
    ctx.strokeRect(360, 180, 720, 440);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '30px monospace';
    ctx.fillText(title, 400, 230);
    ctx.fillStyle = '#e8e3d8';
    ctx.font = '19px monospace';
    lines.forEach((l, i) => ctx.fillText(l, 400, 280 + i * 30));
  }

  return function render(world) {
    clear();
    water();
    dock();
    angler();
    for (const f of world.fish) if (f.state !== FISH_STATE.ESCAPING) fish(f);
    if (world.hook.cast) line(world.hook);
    hud(world);

    if (world.state === STATE_TITLE) {
      panel('REEL DEBT', [
        'Eight days on the lake.',
        'Space casts, R reels.',
        'B pays the dock, U buys gear.',
        'Enter to start.',
      ]);
    } else if (world.state === STATE_SHOP) {
      panel('SHOP', [
        'Rod: ' + world.rod.name,
        'Next rod: ' + (world.rodLevel < 2 ? SHOP.rod3.name : '—'),
        'Bait: ' + world.baitKind,
        'U buys, B leaves.',
      ]);
    } else if (world.state === STATE_OVER) {
      panel('DAY ' + world.day + ' WORTH', [
        'Casts: ' + world.casts,
        'Caught: ' + world.caught,
        'Value: ' + world.dayValue,
        'Dock fee: -' + 5,
        'Net: ' + Math.max(0, world.dayValue - 5),
      ]);
    }
  };
}
