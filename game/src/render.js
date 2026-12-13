// Painted rendering: a flooded library at the waterline. Arched windows,
// drowned bookshelves, floating desks and books, god-rays through glass,
// and fish painted from their species data — shape, fins, pattern, glow.
// Everything is drawn with canvas paths; there are no image files.
import { ROOMS, HOURS } from './spots.js';
import { RARITY_COLORS, RARITY_NAMES } from './species.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 452;

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = `rgba(24,20,14,${alpha})`;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(242,201,76,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSkyAndWindows(ctx, room, hour, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, room.sky[1]);
  grad.addColorStop(0.65, room.sky[0]);
  grad.addColorStop(1, '#f7e3b0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);

  // Sun or moon disc low over the water, by hour.
  const discX = [300, 640, 980, 980][hour];
  const discY = [330, 150, 340, 130][hour];
  const glow = ctx.createRadialGradient(discX, discY, 10, discX, discY, 260);
  glow.addColorStop(0, hour === 3 ? 'rgba(220,232,255,0.85)' : 'rgba(255,240,190,0.95)');
  glow.addColorStop(0.25, hour === 3 ? 'rgba(160,190,240,0.28)' : 'rgba(255,205,120,0.4)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, WATER_Y);
  ctx.beginPath();
  ctx.arc(discX, discY, hour === 3 ? 34 : 46, 0, Math.PI * 2);
  ctx.fillStyle = hour === 3 ? '#e8eef8' : '#fff3cf';
  ctx.fill();
  if (hour === 3) {
    ctx.beginPath(); ctx.arc(discX + 16, discY - 8, 28, 0, Math.PI * 2);
    ctx.fillStyle = room.sky[1]; ctx.fill();
    const r = seeded(77);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 90; i++) ctx.fillRect(r() * W, r() * 300, 2, 2);
  }

  // Three great arched windows with mullions — the library's glass wall.
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 400, w = 300, top = 46;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x, top + w / 2);
    ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, WATER_Y);
    ctx.closePath();
    ctx.clip();
    const glass = ctx.createLinearGradient(0, top, 0, WATER_Y);
    glass.addColorStop(0, 'rgba(255,255,255,0.20)');
    glass.addColorStop(1, 'rgba(255,220,160,0.05)');
    ctx.fillStyle = glass;
    ctx.fillRect(x, top, w, WATER_Y - top);
    ctx.strokeStyle = 'rgba(42,29,18,0.75)';
    ctx.lineWidth = 7;
    for (let m = 1; m < 4; m++) {
      ctx.beginPath(); ctx.moveTo(x + (w / 4) * m, top); ctx.lineTo(x + (w / 4) * m, WATER_Y); ctx.stroke();
    }
    for (let m = 1; m < 5; m++) {
      ctx.beginPath(); ctx.moveTo(x, top + m * 84); ctx.lineTo(x + w, top + m * 84); ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x, top + w / 2);
    ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, WATER_Y);
    ctx.strokeStyle = '#2a1d12';
    ctx.lineWidth = 12;
    ctx.stroke();
  }

  // God-rays slanting through the glass, slowly breathing.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(t * 0.00022 + i * 1.7) * 26;
    const x = 240 + i * 290 + sway;
    const ray = ctx.createLinearGradient(x, 0, x + 190, WATER_Y);
    ray.addColorStop(0, 'rgba(255,236,180,0.20)');
    ray.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 90, 0); ctx.lineTo(x + 300, WATER_Y); ctx.lineTo(x + 120, WATER_Y);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

const BOOK_COLORS = ['#8a3b2e', '#2e5e6e', '#b8862e', '#4a6e3e', '#6e3e6e', '#a85a2e', '#33506e', '#7a2e3e'];

function drawShelf(ctx, x, y, w, rows, seed, alpha) {
  const r = seeded(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(x - 8, y - 10, w + 16, rows * 62 + 20);
  for (let row = 0; row < rows; row++) {
    const shelfY = y + row * 62;
    let bx = x;
    while (bx < x + w - 14) {
      const bw = 12 + r() * 16;
      const bh = 40 + r() * 14;
      ctx.fillStyle = BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)];
      ctx.fillRect(bx, shelfY + 54 - bh, bw, bh);
      ctx.fillStyle = 'rgba(242,201,76,0.75)';
      ctx.fillRect(bx + 2, shelfY + 54 - bh + 6, bw - 4, 3);
      bx += bw + 2;
      if (r() < 0.08) bx += 22; // a gap where a book floated away
    }
    ctx.fillStyle = '#54381e';
    ctx.fillRect(x - 8, shelfY + 54, w + 16, 8);
  }
  ctx.restore();
}

function drawWater(ctx, room, hour, t, weather) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, room.water);
  grad.addColorStop(1, room.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Sun glitter path on the surface.
  const discX = [300, 640, 980, 980][hour];
  const r = seeded(1234);
  for (let i = 0; i < 130; i++) {
    const y = WATER_Y + 6 + r() * 190;
    const spread = 40 + (y - WATER_Y) * 1.15;
    const x = discX + (r() - 0.5) * 2 * spread + Math.sin(t * 0.002 + i) * 7;
    ctx.fillStyle = `rgba(255,236,180,${0.10 + r() * 0.30})`;
    ctx.fillRect(x, y, 14 + r() * 42, 2.4);
  }
  // Rolling surface lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = WATER_Y + 4 + row * 26 + Math.sin(x * 0.014 + t * 0.0016 + row * 1.9) * 3.2;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Drowned shelf silhouettes under the surface.
  drawShelf(ctx, 60, WATER_Y + 42, 300, 3, 41, 0.30);
  drawShelf(ctx, 920, WATER_Y + 30, 300, 3, 97, 0.26);
  // Drifting motes / plankton sparkle.
  const m = seeded(555);
  ctx.fillStyle = 'rgba(255,246,200,0.5)';
  for (let i = 0; i < 70; i++) {
    const x = (m() * W + Math.sin(t * 0.0004 + i * 2.1) * 18 + W) % W;
    const y = WATER_Y + 14 + m() * (H - WATER_Y - 30);
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(210,230,255,0.55)';
    ctx.lineWidth = 1.6;
    const rr = seeded(Math.floor(t / 90));
    for (let i = 0; i < 110; i++) {
      const x = rr() * W, y = rr() * H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); ctx.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const x = rr() * W, y = WATER_Y + 8 + rr() * 150;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(x, y, 9 + rr() * 12, 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (weather === 'mist') {
    for (let i = 0; i < 6; i++) {
      const y = WATER_Y - 34 + i * 26;
      const x = Math.sin(t * 0.00018 + i * 2.4) * 120;
      const fog = ctx.createRadialGradient(640 + x, y, 40, 640 + x, y, 620);
      fog.addColorStop(0, 'rgba(240,246,246,0.20)');
      fog.addColorStop(1, 'rgba(240,246,246,0)');
      ctx.fillStyle = fog;
      ctx.fillRect(0, y - 60, W, 120);
    }
  }
}

// A fish painted from its species: shape sets the silhouette, pattern the
// markings, rarity a soft glow. dir = 1 faces right, -1 faces left.
export function drawFish(ctx, species, x, y, len, dir, bend, t) {
  const depthRatio = { slim: 0.30, deep: 0.46, long: 0.22, eel: 0.13 }[species.shape] || 0.32;
  const d = len * depthRatio;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend * 0.35);
  if (species.pattern === 'glow' || species.rarity >= 5) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    glow.addColorStop(0, 'rgba(255,220,120,0.5)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, len * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  const wag = Math.sin(t * 0.012) * len * 0.05;
  // Tail fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.62, -d * 0.95 + wag, -len * 0.66, -d * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.55, 0, -len * 0.66, d * 1.05 + wag);
  ctx.quadraticCurveTo(-len * 0.62, d * 0.95 + wag, -len * 0.42, 0);
  ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -d * 0.72);
  ctx.quadraticCurveTo(len * 0.02, -d * 1.45, len * 0.22, -d * 0.68);
  ctx.quadraticCurveTo(len * 0.02, -d * 0.5, -len * 0.18, -d * 0.72);
  ctx.fill();
  // Body.
  const bodyGrad = ctx.createLinearGradient(0, -d, 0, d);
  bodyGrad.addColorStop(0, species.body);
  bodyGrad.addColorStop(0.62, species.body);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.quadraticCurveTo(len * 0.18, -d, -len * 0.24, -d * 0.62);
  ctx.quadraticCurveTo(-len * 0.46, -d * 0.2, -len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.46, d * 0.2, -len * 0.24, d * 0.62);
  ctx.quadraticCurveTo(len * 0.18, d, len * 0.5, 0);
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (species.pattern === 'bars') {
    ctx.fillStyle = 'rgba(24,36,20,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.17, -d, len * 0.07, d * 2);
  } else if (species.pattern === 'spots') {
    const r = seeded(species.name.length * 31 + 7);
    ctx.fillStyle = 'rgba(30,30,34,0.55)';
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      ctx.arc((r() - 0.45) * len * 0.85, (r() - 0.5) * d * 1.3, 2 + r() * len * 0.022, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scale') {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.6;
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 7; col++) {
        ctx.beginPath();
        ctx.arc(-len * 0.36 + col * len * 0.13 + (row % 2) * 8, row * d * 0.34, len * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === 'stripe') {
    ctx.fillStyle = species.fin;
    ctx.fillRect(-len * 0.46, -d * 0.14, len * 0.96, d * 0.28);
  } else if (species.pattern === 'patches') {
    ctx.fillStyle = '#d86a2e';
    const r = seeded(19);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse((r() - 0.4) * len * 0.8, (r() - 0.5) * d, len * 0.085, d * 0.3, r(), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.fillStyle = 'rgba(240,240,230,0.8)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.38 + i * len * 0.13, -d * 0.52, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'glow') {
    ctx.fillStyle = 'rgba(255,244,190,0.95)';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.4 + i * len * 0.115, d * 0.34, len * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Gill curve and pectoral fin.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, d * 0.72, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, d * 0.3);
  ctx.quadraticCurveTo(len * 0.02, d * 1.05, -len * 0.1, d * 0.95);
  ctx.quadraticCurveTo(len * 0.02, d * 0.45, len * 0.16, d * 0.3);
  ctx.fill();
  // Eye and mouth.
  ctx.beginPath(); ctx.arc(len * 0.36, -d * 0.22, Math.max(3, len * 0.035), 0, Math.PI * 2);
  ctx.fillStyle = '#101418'; ctx.fill();
  ctx.beginPath(); ctx.arc(len * 0.375, -d * 0.27, Math.max(1.2, len * 0.013), 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(len * 0.47, d * 0.1, len * 0.05, 0.4, 2.4);
  ctx.stroke();
  ctx.restore();
}

// The fisher: a small reader in a yellow coat, standing on a floating
// reading desk that serves as a raft, rod bending with the line's load.
export function drawFisher(ctx, x, y, rodAngle, bend, rodColor, t) {
  const bob = Math.sin(t * 0.0016) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(1.32, 1.32);
  // Desk-raft with books and a lantern.
  ctx.fillStyle = '#5e3f22';
  roundRect(ctx, -86, 26, 190, 16, 6); ctx.fill();
  ctx.fillStyle = '#7a552e';
  roundRect(ctx, -86, 22, 190, 10, 5); ctx.fill();
  ctx.fillStyle = '#3a2818';
  ctx.fillRect(-70, 42, 12, 26); ctx.fillRect(66, 42, 12, 26);
  const cols = ['#8a3b2e', '#2e5e6e', '#b8862e'];
  cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-78 + i * 4, 8 - i * 9, 34, 9); });
  // Lantern glow.
  const lg = ctx.createRadialGradient(88, -6, 2, 88, -6, 66);
  lg.addColorStop(0, 'rgba(255,214,120,0.85)');
  lg.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(88, -6, 66, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1d12'; ctx.fillRect(80, -20, 16, 26);
  ctx.fillStyle = '#ffd678'; ctx.fillRect(83, -16, 10, 17);
  // Legs, coat, head, hat.
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-10, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(16, 24); ctx.stroke();
  ctx.fillStyle = '#e8a81e';
  ctx.beginPath();
  ctx.moveTo(-20, 22); ctx.quadraticCurveTo(-24, -52, -6, -66);
  ctx.lineTo(16, -66); ctx.quadraticCurveTo(28, -40, 24, 22);
  ctx.quadraticCurveTo(2, 30, -20, 22); ctx.fill();
  ctx.fillStyle = '#c2841a'; ctx.fillRect(-20, -18, 45, 8);
  ctx.beginPath(); ctx.arc(4, -80, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#eec39a'; ctx.fill();
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath(); ctx.ellipse(4, -92, 24, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -94, 14, Math.PI, 0); ctx.fill();
  // Arms reaching to the rod grip.
  const gripX = 34, gripY = -52;
  ctx.strokeStyle = '#e8a81e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -56); ctx.quadraticCurveTo(26, -44, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#eec39a'; ctx.fill();
  // Rod: a tapered curve that bends harder as tension rises.
  const tipX = gripX + Math.cos(rodAngle) * 235;
  const tipY = gripY + Math.sin(rodAngle) * 235 + bend * 66;
  ctx.strokeStyle = rodColor; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - Math.cos(rodAngle) * 26, gripY - Math.sin(rodAngle) * 26);
  ctx.quadraticCurveTo(
    gripX + Math.cos(rodAngle) * 150, gripY + Math.sin(rodAngle) * 150 + bend * 20,
    tipX, tipY);
  ctx.stroke();
  ctx.restore();
  return { tipX: x + tipX * 1.32, tipY: y + bob + tipY * 1.32, gripX: x + gripX * 1.32, gripY: y + bob + gripY * 1.32 };
}

export function drawScene(ctx, state, t) {
  const room = ROOMS[state.room];
  drawSkyAndWindows(ctx, room, state.hour, t);
  drawShelf(ctx, 18, 150, 190, 4, 11, 0.92);
  drawShelf(ctx, 1072, 150, 190, 4, 23, 0.92);
  drawShelf(ctx, 452, 96, 376, 2, 37, 0.35);
  // Clock in the tower room, moon-phase dial elsewhere.
  ctx.save();
  ctx.beginPath(); ctx.arc(640, 118, 52, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(247,236,208,0.92)'; ctx.fill();
  ctx.strokeStyle = '#2a1d12'; ctx.lineWidth = 7; ctx.stroke();
  const hourAngle = (state.hour * 6 + 6) / 12 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2a1d12'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(640, 118);
  ctx.lineTo(640 + Math.cos(hourAngle) * 34, 118 + Math.sin(hourAngle) * 34); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 118);
  ctx.lineTo(640 + Math.cos(t * 0.0001) * 44, 118 + Math.sin(t * 0.0001) * 44); ctx.stroke();
  ctx.restore();
  // Floating books drifting on the surface.
  const r = seeded(2024);
  for (let i = 0; i < 9; i++) {
    const bx = 90 + r() * 1100;
    const by = WATER_Y + 16 + r() * 120 + Math.sin(t * 0.0018 + i * 2.2) * 2.5;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 0.0012 + i) * 0.08);
    ctx.fillStyle = BOOK_COLORS[i % BOOK_COLORS.length];
    roundRect(ctx, -22, -5, 44, 10, 3); ctx.fill();
    ctx.fillStyle = '#f2ead6';
    ctx.fillRect(-19, -3, 38, 3);
    ctx.restore();
  }
  drawWater(ctx, room, state.hour, t, state.weather);
  // Hour tint washes the whole frame.
  ctx.fillStyle = HOURS[state.hour].tint;
  ctx.fillRect(0, 0, W, H);
  // Vignette.
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,12,16,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

export function drawSplash(ctx, x, y, scale, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  for (let ring = 0; ring < 3; ring++) {
    ctx.lineWidth = 2.4 - ring * 0.6;
    ctx.beginPath();
    ctx.ellipse(x, y, (16 + ring * 15) * scale, (5 + ring * 4.5) * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const r = seeded(88);
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI;
    const dist = (10 + r() * 42) * scale;
    const px = x + Math.cos(a) * dist;
    const py = y - Math.abs(Math.sin(a)) * dist * (0.5 + 0.3 * Math.sin(t * 0.01 + i));
    ctx.beginPath(); ctx.arc(px, py, 2.2 * scale, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export { RARITY_COLORS, RARITY_NAMES };
