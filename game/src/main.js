// THE FLOODED LIBRARY — a fishing game in a drowned library.
// Read the room, the hour and the lure box; cast to a shadow; hook on the
// bite; then read the fish — reel while it rests, ease off while it surges,
// and never let the tension needle bury itself in the red. Sell the day's
// catch to the archivist, fill her orders, and complete the 24-fish journal.
import { SPECIES, RARITY_NAMES, RARITY_COLORS, pickSpecies, rollWeight } from './species.js';
import { ROOMS, HOURS, WEATHERS, RODS, LURES, ORDERS, DAY_CASTS } from './spots.js';
import { W, H, WATER_Y, drawScene, drawFish, drawFisher, drawSplash, panel, text, roundRect } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Deterministic RNG for screenshot states; live play seeds from the clock.
let seed = shot ? 20261213 : (Date.now() % 2147483647);
function rand() { seed = (seed * 1664525 + 1013904223) % 2147483647; return seed / 2147483647; }

const state = {
  mode: 'aim',            // aim | charging | casting | waiting | bite | fight | caught | shop | journal | dayend
  room: 0, hour: 0, weather: 'clear',
  coins: 40, day: 1, castsLeft: DAY_CASTS,
  rodIdx: 0, lureIdx: 0, ownedRods: [true], ownedLures: [true],
  catches: [],            // {species, kg, coins}
  journal: new Set(),
  orderIdx: 0, orderProgress: 0,
  aimX: 880, power: 0, chargeDir: 1,
  bobber: null, castT: 0, castFrom: null, castTo: null,
  waitT: 0, biteAt: 0, biteWindow: 0, nibble: 0,
  fish: null, fishKg: 0, tension: 0, distance: 0, stamina: 1,
  mood: 'rest', moodT: 0, perfect: false,
  message: '', messageT: 0,
  shadows: [], particles: [],
  totalCoinsEarned: 0, bestKg: 0,
};

function say(msg, seconds = 3.2) { state.message = msg; state.messageT = seconds; }
function rod() { return RODS[state.rodIdx]; }
function lure() { return LURES[state.lureIdx]; }
function order() { return ORDERS[state.orderIdx % ORDERS.length]; }

function spawnShadows() {
  state.shadows = [];
  const n = 5 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    state.shadows.push({
      x: 430 + rand() * 760, y: WATER_Y + 46 + rand() * 150,
      len: 52 + rand() * 86, dir: rand() < 0.5 ? 1 : -1,
      speed: 9 + rand() * 20, phase: rand() * 9,
      species: pickSpecies(state.room, state.hour, lure().id, rand),
    });
  }
}
spawnShadows();

function burst(x, y, color, n = 22) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y, vx: (rand() - 0.5) * 260, vy: -rand() * 260 - 40,
      life: 0.7 + rand() * 0.6, color, size: 2 + rand() * 3.5,
    });
  }
}

// ---------- the cast, the bite, the fight ----------
function startCast() {
  const reach = rod().reach;
  const targetX = 400 + state.power * 780 * reach;
  state.castFrom = { x: 468, y: 330 };
  state.castTo = { x: Math.min(targetX, 1210), y: WATER_Y + 26 + rand() * 60 };
  state.castT = 0;
  state.mode = 'casting';
  sfx.cast();
}

function landBobber() {
  state.bobber = { x: state.castTo.x, y: state.castTo.y };
  state.mode = 'waiting';
  const weather = WEATHERS.find(w => w.id === state.weather);
  state.biteAt = (1.6 + rand() * 3.4) / weather.bite;
  state.waitT = 0;
  state.nibble = 0;
  sfx.splash();
  burst(state.bobber.x, state.bobber.y, '#ffffff', 14);
  say('The bobber settles. Watch it — hook the instant it dives.');
}

function beginBite() {
  state.mode = 'bite';
  state.biteWindow = 0.85;
  state.fish = pickSpecies(state.room, state.hour, lure().id, rand);
  state.fishKg = rollWeight(state.fish, rand);
  sfx.bite();
  burst(state.bobber.x, state.bobber.y, '#ffd678', 18);
}

function hookFish() {
  const perfect = state.biteWindow > 0.55;
  state.perfect = perfect;
  state.mode = 'fight';
  state.distance = 0.72 + rand() * 0.2;      // 1 = far, 0 = landed
  state.stamina = 1;
  state.tension = perfect ? 22 : 38;
  state.mood = 'surge';
  state.moodT = 1.1;
  sfx.hook();
  say(perfect ? 'PERFECT HOOK! It is on — reel while it rests, ease off on a surge!'
              : 'Hooked! Reel while it rests, ease off when it surges!');
}

function loseFish(why) {
  sfx.snap();
  say(why, 3.6);
  state.fish = null;
  state.bobber = null;
  spendCast();
}

function landFish() {
  const sp = state.fish;
  const value = Math.round(sp.coins * (0.7 + state.fishKg / sp.kg[1]) * (state.perfect ? 1.25 : 1));
  const isNew = !state.journal.has(sp.id);
  state.journal.add(sp.id);
  state.catches.push({ species: sp, kg: state.fishKg, coins: value });
  state.coins += value;
  state.totalCoinsEarned += value;
  state.bestKg = Math.max(state.bestKg, state.fishKg);
  state.mode = 'caught';
  state.caughtAt = performance.now();
  sfx.caught(sp.rarity);
  burst(560, WATER_Y - 90, RARITY_COLORS[sp.rarity], 34);
  // The archivist's order.
  const ord = order();
  if (ord.species === sp.id) {
    state.orderProgress++;
    if (state.orderProgress >= ord.count) {
      state.coins += ord.reward;
      state.totalCoinsEarned += ord.reward;
      say(`Order filled! The archivist pays ${ord.reward} coins.`, 4.4);
      state.orderIdx++;
      state.orderProgress = 0;
      setTimeout(() => sfx.coin(), 350);
    }
  }
  state.lastCatch = { species: sp, kg: state.fishKg, coins: value, isNew };
}

function spendCast() {
  state.castsLeft--;
  state.hour = (state.hour + 1) % 4;
  if (rand() < 0.34) state.weather = WEATHERS[Math.floor(rand() * 3)].id;
  spawnShadows();
  if (state.castsLeft <= 0) {
    state.mode = 'dayend';
  } else if (state.mode !== 'caught') {
    state.mode = 'aim';
  }
}

function nextDay() {
  state.day++;
  state.castsLeft = DAY_CASTS;
  state.catches = [];
  state.hour = 0;
  state.mode = 'aim';
  spawnShadows();
  say(`Day ${state.day}. The lamps are lit, the water is calm.`);
}

// ---------- input ----------
let mouse = { x: 880, y: 300, down: false };
canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (W / r.width);
  mouse.y = (e.clientY - r.top) * (H / r.height);
  if (state.mode === 'aim') state.aimX = Math.max(430, Math.min(1210, mouse.x));
});
canvas.addEventListener('mousedown', () => {
  mouse.down = true;
  if (state.mode === 'aim') { state.mode = 'charging'; state.power = 0; state.chargeDir = 1; }
  else if (state.mode === 'bite') hookFish();
  else if (state.mode === 'caught' && performance.now() - state.caughtAt > 600) {
    state.fish = null; state.bobber = null; spendCast();
    if (state.mode === 'caught') state.mode = 'aim';
  } else if (state.mode === 'dayend') nextDay();
});
window.addEventListener('mouseup', () => {
  mouse.down = false;
  if (state.mode === 'charging') startCast();
});
window.addEventListener('keyup', e => {
  if (e.key === ' ') mouse.down = false;
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '4' && (state.mode === 'aim' || state.mode === 'charging')) {
    state.room = +k - 1;
    spawnShadows();
    say(`${ROOMS[state.room].name} — ${ROOMS[state.room].note}`);
    sfx.page();
  } else if (k === 'q') {
    let next = state.lureIdx;
    do { next = (next + 1) % LURES.length; } while (!state.ownedLures[next] && next !== state.lureIdx);
    state.lureIdx = next;
    say(`Lure: ${lure().name} — ${lure().note}`);
    spawnShadows();
  } else if (k === 'b') {
    state.mode = state.mode === 'shop' ? 'aim' : 'shop';
    sfx.page();
  } else if (k === 'l' || k === 'j') {
    state.mode = state.mode === 'journal' ? 'aim' : 'journal';
    sfx.page();
  } else if (k === 'm') {
    setMuted(!isMuted());
    say(isMuted() ? 'Sound off.' : 'Sound on.');
  } else if (k === ' ' && state.mode === 'bite') {
    hookFish();
    e.preventDefault();
  } else if (k === ' ' && state.mode === 'fight') {
    mouse.down = true; // keyboard alternative: hold Space to reel
    e.preventDefault();
  } else if (state.mode === 'shop') {
    shopKey(k);
  }
});

function shopKey(k) {
  const items = [
    ...RODS.map((r, i) => ({ kind: 'rod', i, price: r.price, owned: state.ownedRods[i] })),
    ...LURES.map((l, i) => ({ kind: 'lure', i, price: l.price, owned: state.ownedLures[i] })),
  ];
  const idx = '123456789'.indexOf(k);
  if (idx < 0 || idx >= items.length) return;
  const item = items[idx];
  if (item.owned) {
    if (item.kind === 'rod') state.rodIdx = item.i; else state.lureIdx = item.i;
    say('Equipped.');
    return;
  }
  if (state.coins < item.price) { say('Not enough coins — sell the archivist a rarer day.'); return; }
  state.coins -= item.price;
  if (item.kind === 'rod') { state.ownedRods[item.i] = true; state.rodIdx = item.i; }
  else { state.ownedLures[item.i] = true; state.lureIdx = item.i; }
  sfx.coin();
  say('Bought and equipped. The archivist approves.');
}

// ---------- update ----------
let last = performance.now();
function update(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.messageT > 0) state.messageT -= dt;

  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1240) s.dir = -1;
    if (s.x < 400) s.dir = 1;
  }
  state.particles = state.particles.filter(p => (p.life -= dt) > 0);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; }

  if (state.mode === 'charging') {
    state.power += state.chargeDir * dt * 0.85;
    if (state.power > 1) { state.power = 1; state.chargeDir = -1; }
    if (state.power < 0) { state.power = 0; state.chargeDir = 1; }
  } else if (state.mode === 'casting') {
    state.castT += dt * 1.5;
    if (state.castT >= 1) landBobber();
  } else if (state.mode === 'waiting') {
    state.waitT += dt;
    state.nibble = Math.max(0, state.nibble - dt * 3);
    if (state.waitT > state.biteAt - 0.9 && rand() < dt * 2.2) state.nibble = 1; // teasing nibbles
    if (state.waitT >= state.biteAt) beginBite();
  } else if (state.mode === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) loseFish('Too slow — it spat the hook and took the story with it.');
  } else if (state.mode === 'fight') {
    updateFight(dt);
  }
}

function updateFight(dt) {
  const sp = state.fish;
  state.moodT -= dt;
  if (state.moodT <= 0) {
    // The fish telegraphs: a surge is preceded by a fin-splash tell.
    state.mood = state.mood === 'surge' ? 'rest' : (rand() < 0.72 ? 'surge' : 'rest');
    state.moodT = state.mood === 'surge'
      ? 0.8 + rand() * 0.9
      : 1.1 + rand() * 1.2 - sp.strength * 0.05;
  }
  const surging = state.mood === 'surge';
  const strength = sp.strength / 10;
  if (mouse.down) {
    // Reeling: gain line, build tension — far worse into a surge.
    const gain = (surging ? 0.028 : 0.115) * rod().reel * (1.25 - strength * 0.55);
    state.distance -= gain * dt * (state.stamina < 0.35 ? 1.5 : 1);
    state.tension += (surging ? 34 + strength * 30 : 11 + strength * 8) * dt;
    state.stamina -= dt * (surging ? 0.012 : 0.05);
    if (rand() < dt * 7) sfx.creak(state.tension);
  } else {
    state.tension -= 30 * dt;
    state.distance += (surging ? 0.045 + strength * 0.05 : 0.008) * dt;
    state.stamina -= dt * (surging ? 0.03 : 0.006);
  }
  state.tension = Math.max(0, state.tension);
  state.stamina = Math.max(0, state.stamina);
  if (state.tension >= rod().line) {
    loseFish(`The line sang, then snapped — the ${sp.name} keeps its secret.`);
    return;
  }
  if (state.distance >= 1.12) {
    loseFish(`It ran for the deep stacks and shook free. The ${sp.name} escapes.`);
    return;
  }
  if (state.distance <= 0.02 || state.stamina <= 0) landFish();
}

// ---------- drawing the game over the scene ----------
function fishFightPos(t) {
  const fx = 520 + state.distance * 560;
  const leap = state.mood === 'surge' ? Math.max(0, Math.sin(t * 0.006)) : 0;
  const fy = WATER_Y + 44 - leap * 118 - state.stamina * 10;
  return { x: fx, y: fy, leap };
}

function drawHud(t) {
  // Top bar: title, room, hour, weather, day and casts — clear of the water.
  panel(ctx, 18, 14, 1244, 58, 0.82);
  text(ctx, 'THE FLOODED LIBRARY', 38, 36, 25, '#f2c94c');
  text(ctx, 'a fishing game', 40, 58, 14, '#cbbd96', 'left', 'italic');
  const room = ROOMS[state.room], hour = HOURS[state.hour];
  const weather = WEATHERS.find(w => w.id === state.weather);
  text(ctx, `${room.name}`, 470, 32, 20, '#f4ead2', 'center');
  text(ctx, `${hour.icon} ${hour.name} · ${weather.name} · Day ${state.day}`, 470, 56, 15, '#cbbd96', 'center');
  text(ctx, `CATCH ${state.catches.length}`, 790, 32, 22, '#7fd8a8', 'center');
  text(ctx, `${state.castsLeft} casts left`, 790, 56, 15, '#cbbd96', 'center');
  text(ctx, `◉ ${state.coins} coins`, 985, 32, 22, '#f2c94c', 'center');
  text(ctx, `journal ${state.journal.size}/24`, 985, 56, 15, '#cbbd96', 'center');
  text(ctx, `${rod().name}`, 1175, 32, 16, '#f4ead2', 'center');
  text(ctx, `lure: ${lure().name}`, 1175, 56, 14, '#cbbd96', 'center');

  // Room tabs down the left edge.
  ROOMS.forEach((r, i) => {
    const y = 92 + i * 52;
    panel(ctx, 18, y, 196, 44, i === state.room ? 0.95 : 0.62);
    text(ctx, `${i + 1}  ${r.short}`, 34, y + 22, 16, i === state.room ? '#f2c94c' : '#d8ccaa');
  });
  // The archivist's order, under the rooms.
  const ord = order();
  const ordSpecies = SPECIES.find(s => s.id === ord.species);
  panel(ctx, 18, 308, 252, 104, 0.88);
  text(ctx, "ARCHIVIST'S ORDER", 34, 330, 14, '#f2c94c');
  text(ctx, `${ordSpecies.name} × ${ord.count}`, 34, 354, 18, '#f4ead2');
  text(ctx, `progress ${state.orderProgress}/${ord.count} · pays ${ord.reward} coins`, 34, 378, 14, '#cbbd96');
  text(ctx, 'B shop · L journal · Q lure', 34, 398, 13, '#9a8c68');

  if (state.messageT > 0 && state.message) {
    ctx.font = 'bold 19px Georgia, serif';
    const w = ctx.measureText(state.message).width + 44;
    panel(ctx, 640 - w / 2, 82, w, 42, 0.9);
    text(ctx, state.message, 640, 104, 19, '#f4ead2', 'center');
  }
}

function drawAimAndLine(t, tip) {
  if (state.mode === 'aim' || state.mode === 'charging') {
    const power = state.mode === 'charging' ? state.power : 0.35 + Math.sin(t * 0.002) * 0.05;
    const tx = 400 + power * 780 * rod().reach;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.setLineDash([3, 9]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + tx) / 2, Math.min(tip.tipY, WATER_Y) - 150 - power * 90, tx, WATER_Y + 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, WATER_Y + 30, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (state.mode === 'charging') {
      panel(ctx, 470, 600, 340, 40, 0.9);
      text(ctx, 'CAST POWER', 492, 621, 15, '#cbbd96');
      roundRect(ctx, 600, 612, 190, 17, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
      roundRect(ctx, 600, 612, 190 * state.power, 17, 8);
      ctx.fillStyle = state.power > 0.85 ? '#e2543a' : '#7fd8a8'; ctx.fill();
    } else {
      text(ctx, 'hold mouse to charge your cast — aim for a shadow', 790, 622, 18, 'rgba(244,234,210,0.92)', 'center');
    }
  }
  if (state.mode === 'casting') {
    const p = state.castT;
    const x = state.castFrom.x + (state.castTo.x - state.castFrom.x) * p;
    const y = state.castFrom.y + (state.castTo.y - state.castFrom.y) * p - Math.sin(p * Math.PI) * 190;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tip.tipX, tip.tipY); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#e2543a'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 4, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
  }
  if ((state.mode === 'waiting' || state.mode === 'bite') && state.bobber) {
    const dip = state.mode === 'bite' ? 16 : state.nibble * 7 + Math.sin(t * 0.004) * 2.5;
    const bx = state.bobber.x, by = state.bobber.y + dip;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + bx) / 2, Math.max(tip.tipY, by) + 26, bx, by - 8);
    ctx.stroke();
    drawSplash(ctx, bx, state.bobber.y + 4, state.mode === 'bite' ? 1.5 : 0.8, t);
    ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#e2543a'; ctx.fill();
    ctx.beginPath(); ctx.arc(bx, by - 5, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    if (state.mode === 'bite') {
      const pulse = 1 + Math.sin(t * 0.02) * 0.12;
      ctx.save();
      ctx.translate(bx, by - 74);
      ctx.scale(pulse, pulse);
      text(ctx, '!', 0, 0, 64, '#ffd678', 'center');
      text(ctx, 'CLICK — HOOK IT!', 0, 44, 21, '#ffffff', 'center');
      ctx.restore();
    }
  }
}

function drawFight(t, tip) {
  const sp = state.fish;
  const pos = fishFightPos(t);
  const len = 108 + Math.min(118, state.fishKg * 13) + sp.rarity * 7;
  // The line, taut and singing, colour shifting toward red with tension.
  const heat = Math.min(1, state.tension / rod().line);
  ctx.strokeStyle = `rgba(${240},${Math.round(240 - heat * 170)},${Math.round(230 - heat * 190)},0.95)`;
  ctx.lineWidth = 2 + heat * 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + pos.x) / 2, Math.min(tip.tipY, pos.y) - 30 + heat * 46, pos.x - len * 0.42, pos.y);
  ctx.stroke();
  if (pos.leap > 0.12) drawSplash(ctx, pos.x, WATER_Y + 30, 1.7, t);
  drawFish(ctx, sp, pos.x, pos.y, len, -1, pos.leap * 0.34 - 0.08, t);
  text(ctx, `${sp.name} · ${state.fishKg.toFixed(2)} kg`, pos.x, pos.y - len * 0.34 - 26, 21, '#ffffff', 'center');
  text(ctx, RARITY_NAMES[sp.rarity].toUpperCase(), pos.x, pos.y - len * 0.34 - 2, 14, RARITY_COLORS[sp.rarity], 'center');

  // Tension + stamina + distance: the three numbers that decide the fight.
  panel(ctx, 392, 584, 560, 116, 0.92);
  text(ctx, 'LINE TENSION', 420, 608, 15, '#cbbd96');
  text(ctx, state.mood === 'surge' ? 'IT SURGES — EASE OFF!' : 'it rests — reel now!', 924, 608, 17,
       state.mood === 'surge' ? '#ff8a6a' : '#7fd8a8', 'right');
  roundRect(ctx, 420, 622, 504, 20, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  const grad = ctx.createLinearGradient(420, 0, 924, 0);
  grad.addColorStop(0, '#7fd8a8'); grad.addColorStop(0.62, '#f2c94c'); grad.addColorStop(1, '#e2543a');
  roundRect(ctx, 420, 622, 504 * Math.min(1, heat), 20, 10);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(420 + 504 * Math.min(1, heat), 618);
  ctx.lineTo(420 + 504 * Math.min(1, heat), 646);
  ctx.stroke();
  text(ctx, 'FISH STAMINA', 420, 664, 13, '#cbbd96');
  roundRect(ctx, 540, 656, 180, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  roundRect(ctx, 540, 656, 180 * state.stamina, 13, 6);
  ctx.fillStyle = '#5ec8e8'; ctx.fill();
  text(ctx, 'DISTANCE', 748, 664, 13, '#cbbd96');
  roundRect(ctx, 828, 656, 96, 13, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  roundRect(ctx, 828, 656, 96 * Math.min(1, state.distance), 13, 6);
  ctx.fillStyle = '#f2c94c'; ctx.fill();
  text(ctx, 'hold mouse to reel · release on a surge', 672, 688, 14, '#9a8c68', 'center', 'italic');
}

function drawCaught(t) {
  const c = state.lastCatch;
  if (!c) return;
  const sp = c.species;
  panel(ctx, 372, 150, 536, 380, 0.94);
  text(ctx, state.perfect ? 'PERFECT CATCH!' : 'CAUGHT!', 640, 192, 34, '#f2c94c', 'center');
  drawFish(ctx, sp, 640, 292, 300, 1, Math.sin(t * 0.004) * 0.16, t);
  text(ctx, sp.name, 640, 388, 32, '#f4ead2', 'center');
  text(ctx, sp.latin, 640, 418, 17, '#cbbd96', 'center', 'italic');
  text(ctx, `${RARITY_NAMES[sp.rarity]} · ${c.kg.toFixed(2)} kg · +${c.coins} coins`, 640, 452, 20, RARITY_COLORS[sp.rarity], 'center');
  text(ctx, c.isNew ? '★ NEW journal entry!' : `journal ${state.journal.size}/24 · catch #${state.catches.length} today`,
       640, 484, 17, '#7fd8a8', 'center');
  text(ctx, 'click to cast again', 640, 512, 15, '#9a8c68', 'center', 'italic');
}

function drawJournal() {
  panel(ctx, 196, 92, 888, 548, 0.96);
  text(ctx, 'THE CATCH JOURNAL', 640, 128, 30, '#f2c94c', 'center');
  const dayValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  text(ctx, `${state.journal.size} of 24 species · today: ${state.catches.length} fish worth ${dayValue} coins · best ${state.bestKg.toFixed(2)} kg`,
       640, 160, 17, '#cbbd96', 'center');
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 228 + col * 214, y = 190 + row * 70;
    const known = state.journal.has(sp.id);
    roundRect(ctx, x, y, 200, 62, 10);
    ctx.fillStyle = known ? 'rgba(255,246,220,0.10)' : 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = known ? RARITY_COLORS[sp.rarity] : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.6; ctx.stroke();
    if (known) {
      drawFish(ctx, sp, x + 50, y + 31, 62, 1, 0, 400);
      text(ctx, sp.name, x + 92, y + 22, 14.5, '#f4ead2');
      text(ctx, `${RARITY_NAMES[sp.rarity]} · ${sp.coins}c`, x + 92, y + 43, 13, RARITY_COLORS[sp.rarity]);
    } else {
      text(ctx, '? ? ?', x + 100, y + 22, 17, '#8a7c5c', 'center');
      text(ctx, `${ROOMS[sp.rooms[0]].short} · ${HOURS[sp.hours[0]].name}`, x + 100, y + 44, 12.5, '#8a7c5c', 'center');
    }
  });
  text(ctx, 'L to close — unknown fish hint at their room and hour', 640, 630, 14, '#9a8c68', 'center', 'italic');
}

function drawShop() {
  panel(ctx, 266, 92, 748, 548, 0.96);
  text(ctx, "THE ARCHIVIST'S SHOP", 640, 128, 30, '#f2c94c', 'center');
  const dayValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  text(ctx, `◉ ${state.coins} coins · today's catch is worth ${dayValue} coins · press a number to buy / equip`,
       640, 160, 16, '#cbbd96', 'center');
  text(ctx, 'RODS — line strength, reel speed, cast reach', 310, 196, 16, '#7fd8a8');
  RODS.forEach((r, i) => {
    const y = 228 + i * 44;
    const owned = state.ownedRods[i];
    const equipped = state.rodIdx === i;
    roundRect(ctx, 306, y - 18, 668, 38, 9);
    ctx.fillStyle = equipped ? 'rgba(242,201,76,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    text(ctx, `${i + 1}. ${r.name}`, 326, y, 18, equipped ? '#f2c94c' : '#f4ead2');
    text(ctx, `line ${r.line} · reel ×${r.reel} · reach ${Math.round(r.reach * 100)}%`, 640, y, 15, '#cbbd96', 'center');
    text(ctx, equipped ? 'EQUIPPED' : owned ? 'owned' : `${r.price} coins`, 954, y, 16,
         equipped ? '#7fd8a8' : '#f2c94c', 'right');
  });
  text(ctx, 'LURES — the right lure triples a family\'s odds (Q to swap)', 310, 472, 16, '#7fd8a8');
  LURES.forEach((l, i) => {
    const y = 504 + i * 38;
    const owned = state.ownedLures[i];
    const equipped = state.lureIdx === i;
    text(ctx, `${i + 6}. ${l.name}`, 326, y, 17, equipped ? '#f2c94c' : '#f4ead2');
    text(ctx, l.note, 640, y, 15, '#cbbd96', 'center');
    text(ctx, equipped ? 'ON THE LINE' : owned ? 'owned' : `${l.price} coins`, 954, y, 16,
         equipped ? '#7fd8a8' : '#f2c94c', 'right');
  });
  text(ctx, 'B to close', 640, 632, 14, '#9a8c68', 'center', 'italic');
}

function drawDayEnd() {
  const dayValue = state.catches.reduce((sum, c) => sum + c.coins, 0);
  panel(ctx, 336, 140, 608, 440, 0.95);
  text(ctx, `DAY ${state.day} — THE LAMPS GO OUT`, 640, 186, 29, '#f2c94c', 'center');
  text(ctx, `${state.catches.length} fish · ${dayValue} coins of catch · journal ${state.journal.size}/24`,
       640, 224, 19, '#f4ead2', 'center');
  state.catches.slice(-7).forEach((c, i) => {
    const y = 268 + i * 36;
    drawFish(ctx, c.species, 452, y, 84, 1, 0, 400);
    text(ctx, c.species.name, 516, y, 17, '#f4ead2');
    text(ctx, `${c.kg.toFixed(2)} kg · ${c.coins}c`, 884, y, 16, RARITY_COLORS[c.species.rarity], 'right');
  });
  text(ctx, 'click for a new day', 640, 544, 17, '#7fd8a8', 'center', 'italic');
}

function draw(t) {
  drawScene(ctx, state, t);
  // Shadow fish cruising under the surface — cast to one.
  for (const s of state.shadows) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    const shadowSpecies = { ...s.species, body: '#0c2a30', belly: '#0c2a30', fin: '#0c2a30', pattern: 'plain' };
    drawFish(ctx, shadowSpecies, s.x, s.y + Math.sin(t * 0.002 + s.phase) * 5, s.len, s.dir, 0, t);
    ctx.restore();
  }
  const fighting = state.mode === 'fight';
  const bend = fighting ? Math.min(1, state.tension / rod().line) : state.mode === 'charging' ? state.power * 0.5 : 0.12;
  const rodAngle = fighting ? -0.72 : state.mode === 'charging' ? -0.5 - state.power * 0.55 : -0.62;
  const tip = drawFisher(ctx, 300, WATER_Y - 26, rodAngle, bend, rod().color, t);
  drawAimAndLine(t, tip);
  if (fighting) drawFight(t, tip);
  for (const p of state.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawHud(t);
  if (state.mode === 'caught') drawCaught(t);
  if (state.mode === 'journal') drawJournal();
  if (state.mode === 'shop') drawShop();
  if (state.mode === 'dayend') drawDayEnd();
}

// ---------- screenshot states: real renders of this same code ----------
// ?shot=cover|fight|journal|shop freezes a rich, honest mid-game moment:
// the same state machine, seeded, with a day's catch already counted.
function setupShot(name) {
  const preCatch = ['roach', 'perch', 'bream', 'chub', 'tench', 'carp', 'dace'];
  for (const id of preCatch) {
    const sp = SPECIES.find(s => s.id === id);
    state.journal.add(id);
    state.catches.push({ species: sp, kg: +(sp.kg[0] + (sp.kg[1] - sp.kg[0]) * 0.55).toFixed(2), coins: sp.coins * 2 });
  }
  state.coins = 286;
  state.castsLeft = 11;
  state.bestKg = 5.42;
  if (name === 'cover') {
    state.room = 3; state.hour = 2; state.weather = 'clear';
    state.fish = SPECIES.find(s => s.id === 'koi');
    state.fishKg = 5.42;
    state.mode = 'fight';
    state.distance = 0.52;
    state.tension = 58;
    state.stamina = 0.46;
    state.mood = 'surge';
    state.rodIdx = 2; state.ownedRods = [true, true, true];
    state.lureIdx = 0;
    say('It surges — ease off the reel!', 99);
  } else if (name === 'fight') {
    state.room = 1; state.hour = 3; state.weather = 'rain';
    state.fish = SPECIES.find(s => s.id === 'pike');
    state.fishKg = 6.81;
    state.mode = 'fight';
    state.distance = 0.68;
    state.tension = 79;
    state.stamina = 0.71;
    state.mood = 'surge';
    state.rodIdx = 2; state.ownedRods = [true, true, true];
    state.ownedLures = [true, true, true];
    state.lureIdx = 2;
    say('Midnight in the Dark Stacks — the line is singing!', 99);
  } else if (name === 'journal') {
    state.room = 0; state.hour = 0;
    ['trout', 'pike', 'grayling', 'glass', 'koi'].forEach(id => state.journal.add(id));
    state.mode = 'journal';
  } else if (name === 'shop') {
    state.room = 1; state.hour = 3; state.weather = 'mist';
    state.ownedRods = [true, true, true];
    state.ownedLures = [true, true, true];
    state.rodIdx = 2; state.lureIdx = 2;
    state.mode = 'shop';
  }
  spawnShadows();
}

if (shot) {
  setupShot(shot);
  // Freeze at a hand-picked frame so the leap and splash read in stills.
  const frozen = shot === 'cover' ? 2618 : 1400;
  draw(frozen);
} else {
  say('Dawn in the Reading Room. Hold the mouse to cast to a shadow.', 5);
  function frame(now) {
    update(now);
    draw(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
