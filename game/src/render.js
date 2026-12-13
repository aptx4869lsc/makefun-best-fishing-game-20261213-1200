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
    g.addColorStop(0, '#1d5a73');
    g.addColorStop(1, '#0a2a38');
    ctx.fillStyle = g;
    ctx.fillRect(0, FIELD.waterY, FIELD.width, FIELD.height - FIELD.waterY);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 24) {
      ctx.lineTo(x, FIELD.waterY + Math.sin(x * 0.05) * 3);
    }
    ctx.stroke();
  }

  function boat() {
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.moveTo(520, 96);
    ctx.lineTo(760, 96);
    ctx.lineTo(730, 130);
    ctx.lineTo(550, 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(630, 40, 6, 56);
    ctx.beginPath();
    ctx.moveTo(636, 44);
    ctx.lineTo(700, 70);
    ctx.lineTo(636, 78);
    ctx.closePath();
    ctx.fill();
  }

  function rod() {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(660, 100);
    ctx.quadraticCurveTo(700, 70, ROD.tipX, ROD.tipY);
    ctx.stroke();
  }

  function fish(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.dir < 0 ? -1 : 1, 1);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-f.size, 0);
    ctx.lineTo(-f.size - 10, -8);
    ctx.lineTo(-f.size - 10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08131e';
    ctx.beginPath();
    ctx.arc(f.size * 0.5, -f.size * 0.1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function line() {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ROD.tipX, ROD.tipY);
    ctx.lineTo(ROD.tipX, world.hookY);
    ctx.stroke();
    ctx.fillStyle = '#e0e0e0';
    ctx.beginPath();
    ctx.arc(ROD.tipX, world.hookY, HOOK_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const HOOK_R = 9;
  let world = null;

  function hud() {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '20px monospace';
    ctx.fillText('Day ' + world.day + '  Coin ' + world.money, 20, 30);
    ctx.fillText('Time ' + Math.max(0, Math.ceil(DAY_SECONDS - world.time)) + 's', 20, 56);
    if (world.message) ctx.fillText(world.message, 20, 82);
    ctx.fillText('Space cast  R reel  B shop', 20, FIELD.height - 20);
  }

  function shop() {
    ctx.fillStyle = 'rgba(4,12,20,0.92)';
    ctx.fillRect(240, 120, 800, 480);
    ctx.strokeStyle = '#3f6f8f';
    ctx.strokeRect(240, 120, 800, 480);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '28px monospace';
    ctx.fillText('The Dock Shop', 300, 170);
    ctx.font = '18px monospace';
    let y = 210;
    for (const key of Object.keys(SHOP)) {
      const s = SHOP[key];
      ctx.fillText(s.name + ' — ' + s.price + ' coin', 300, y);
      y += 30;
    }
    ctx.fillText('Day worth: ' + world.caught.reduce((a, f) => a + f.value, 0), 300, y + 20);
    ctx.fillText('Press U to buy, B to leave', 300, y + 60);
  }

  function over() {
    ctx.fillStyle = 'rgba(4,12,20,0.9)';
    ctx.fillRect(240, 160, 800, 400);
    ctx.fillStyle = '#e8eef2';
    ctx.font = '34px monospace';
    ctx.fillText('The season is over', 340, 240);
    ctx.font = '20px monospace';
    ctx.fillText('Total coin: ' + world.money, 340, 300);
    ctx.fillText('Press N to fish again', 340, 360);
  }

  function title() {
    ctx.fillStyle = '#e8eef2';
    ctx.font = '52px monospace';
    ctx.fillText('REEL DEBT', 470, 300);
    ctx.font = '20px monospace';
    ctx.fillText('Cast with Space, reel with R, shop with B', 400, 360);
    ctx.fillText('Press Enter to launch', 430, 400);
  }

  return {
    setWorld(w) { world = w; },
    draw() {
      clear();
      water();
      boat();
      rod();
      if (world) {
        for (const f of world.fish) fish(f);
        if (world.cast || world.hookY > ROD.tipY) line();
        if (world.state === STATE_PLAY) hud();
        else if (world.state === STATE_SHOP) shop();
        else if (world.state === STATE_OVER) over();
        else if (world.state === STATE_TITLE) title();
      }
    },
  };
}
