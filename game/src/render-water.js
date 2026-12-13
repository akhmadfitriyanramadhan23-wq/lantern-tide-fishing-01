// The living scene: gradient sky and water, layered hills, lantern boats,
// the pier and its angler, weather, and the line itself — slack, taut or
// singing — with the fish on the end of it. The HUD lives in hud.js.
import { VIEW, spotOf, hourOf } from './state.js';
import { ROD_TIP, idealPower } from './cast.js';
import { FISH_MODES } from './fight.js';
import { drawFish, drawFishShadow } from './render-fish.js';
import { rodOf } from './state.js';

const W = VIEW.sceneW;
const WY = VIEW.waterY;

function hash(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >> 13; x = (x * 1274126177) >>> 0; x ^= x >> 16;
  return (x >>> 0) / 4294967296;
}

function hillLayer(ctx, baseY, amp, color, seed, t) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WY + 6);
  for (let x = 0; x <= W; x += 24) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - hash(seed * 100 + x / 24) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WY + 6);
  ctx.closePath();
  ctx.fill();
  void t;
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - s * 0.04, y - s * 0.22, s * 0.08, s * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = s * (0.52 - i * 0.13);
    const yy = y - s * (0.18 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy);
    ctx.lineTo(x, yy - s * 0.42);
    ctx.lineTo(x + w / 2, yy);
    ctx.closePath();
    ctx.fill();
  }
}

function lantern(ctx, x, y, r, t, phase) {
  const flicker = 0.85 + Math.sin(t * 3.4 + phase) * 0.15;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4.2);
  glow.addColorStop(0, `rgba(255,190,90,${0.55 * flicker})`);
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe3a8';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.45, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,70,20,0.7)';
  ctx.lineWidth = 1.2;
  for (const k of [-0.45, 0, 0.45]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * k) + 0.6, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#7a3c1c';
  ctx.fillRect(x - r * 0.4, y - r - 3, r * 0.8, 4);
  ctx.fillRect(x - r * 0.4, y + r - 1, r * 0.8, 4);
}

function distantBoat(ctx, x, y, s, t, dark) {
  const bob = Math.sin(t * 1.3 + x) * 2.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(-46, 0); ctx.lineTo(46, 0); ctx.lineTo(34, 13); ctx.lineTo(-34, 13);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -34, 4, 34);
  ctx.beginPath();
  ctx.moveTo(3, -33); ctx.lineTo(3, -4); ctx.lineTo(30, -4);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,240,214,0.85)';
  ctx.fill();
  ctx.restore();
  lantern(ctx, x - 38 * s, y - 12 * s + bob, 5 * s, t, x);
}

function drawSky(ctx, state) {
  const spot = spotOf(state);
  const hour = hourOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, WY);
  grad.addColorStop(0, spot.sky[0]);
  grad.addColorStop(0.45, spot.sky[1]);
  grad.addColorStop(0.78, spot.sky[2]);
  grad.addColorStop(1, spot.sky[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WY + 2);

  if (hour === 'night' || spot.feature === 'abyss' || spot.feature === 'mangrove') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 130; i++) {
      const x = hash(i * 3 + 1) * W;
      const y = hash(i * 7 + 2) * WY * 0.72;
      ctx.globalAlpha = 0.25 + hash(i * 11) * 0.75 * (0.7 + 0.3 * Math.sin(state.t * 2 + i));
      ctx.fillRect(x, y, hash(i) > 0.9 ? 2.4 : 1.4, hash(i) > 0.9 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }
  // Sun or moon with a halo, placed by the spot.
  const sunX = W * 0.72;
  const sunY = WY * spot.sunY;
  const halo = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 190);
  halo.addColorStop(0, hour === 'night' ? 'rgba(220,232,255,0.5)' : 'rgba(255,205,120,0.65)');
  halo.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, hour === 'night' ? 30 : 44, 0, Math.PI * 2); ctx.fill();
  if (hour === 'night') {
    ctx.fillStyle = 'rgba(190,205,230,0.8)';
    for (const [mx, my, mr] of [[-10, -6, 6], [9, 8, 4.5], [2, -14, 3.5]]) {
      ctx.beginPath(); ctx.arc(sunX + mx, sunY + my, mr, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Slow clouds.
  ctx.fillStyle = hour === 'night' ? 'rgba(30,40,80,0.55)' : 'rgba(255,235,220,0.5)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash(i * 17) * (W + 300) + state.t * (4 + i)) % (W + 300)) - 150;
    const cy = 46 + hash(i * 23) * 130;
    const s = 46 + hash(i * 29) * 60;
    ctx.beginPath();
    ctx.ellipse(cx, cy, s, s * 0.24, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.5, cy + 6, s * 0.7, s * 0.2, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - s * 0.5, cy + 8, s * 0.62, s * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  hillLayer(ctx, WY - 66, 150, spot.hillFar, 3, state.t);
  hillLayer(ctx, WY - 18, 96, spot.hills, 9, state.t);
  for (let i = 0; i < 26; i++) {
    const x = hash(i * 31 + state.spot * 7) * W;
    const y = WY - 8 - hash(i * 37) * 52;
    pine(ctx, x, y, 34 + hash(i * 41) * 44, spot.hills);
  }
  distantBoat(ctx, 806, WY - 16, 0.72, state.t, spot.hills);
  distantBoat(ctx, 560, WY - 8, 0.5, state.t + 2, spot.hills);
  // Birds heading home across the last light.
  ctx.strokeStyle = 'rgba(24,22,44,0.8)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = ((hash(i * 131) * (W + 200) + state.t * 17) % (W + 200)) - 100;
    const by = 92 + hash(i * 137) * 110 + Math.sin(state.t * 2 + i * 1.8) * 5;
    const flap = Math.sin(state.t * 7 + i * 2.1) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, state) {
  const spot = spotOf(state);
  const grad = ctx.createLinearGradient(0, WY, 0, VIEW.h);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(0.35, spot.water[1]);
  grad.addColorStop(1, spot.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WY, W, VIEW.h - WY);

  // Sun/moon reflection column, shimmering.
  const sunX = W * 0.72;
  for (let i = 0; i < 46; i++) {
    const y = WY + 8 + i * 5.6;
    const spread = 16 + i * 2.6;
    const wob = Math.sin(state.t * 2.2 + i * 1.7) * spread * 0.35;
    const len = spread * (0.5 + hash(i * 13 + Math.floor(state.t * 3)) * 0.9);
    ctx.fillStyle = hourOf(state) === 'night' ? 'rgba(210,228,255,0.35)' : 'rgba(255,196,107,0.42)';
    ctx.fillRect(sunX + wob - len / 2, y, len, 2.4);
  }
  // General sparkle.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 70; i++) {
    const x = hash(i * 43 + Math.floor(state.t * 2)) * W;
    const y = WY + 10 + hash(i * 47) * (VIEW.h - WY - 24);
    ctx.fillRect(x, y, 8 + hash(i * 53) * 22, 1.6);
  }
  // Lantern reflections near the pier.
  for (const lx of [86, 196, 308]) {
    for (let i = 0; i < 12; i++) {
      const y = WY + 16 + i * 15;
      const len = 12 + hash(i * 7 + lx) * 26;
      ctx.fillStyle = 'rgba(255,184,77,0.30)';
      ctx.fillRect(lx + Math.sin(state.t * 2.6 + i) * 5 - len / 2, y, len, 2.6);
    }
  }
  if (spot.feature === 'abyss' || spot.feature === 'mangrove') {
    ctx.fillStyle = 'rgba(140,255,230,0.8)';
    for (let i = 0; i < 60; i++) {
      const x = hash(i * 59) * W;
      const y = WY + 24 + hash(i * 61) * (VIEW.h - WY - 50);
      ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(state.t * 1.6 + i * 2.1));
      ctx.beginPath(); ctx.arc(x, y, 1.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // Cruising shadows — the water is alive even before you cast.
  for (let i = 0; i < 4; i++) {
    const speed = 14 + i * 6;
    const x = ((hash(i * 67) * (W + 240) + state.t * speed * (i % 2 ? -1 : 1)) % (W + 240) + W + 240) % (W + 240) - 120;
    const y = WY + 74 + i * 44 + Math.sin(state.t * 1.4 + i * 2) * 6;
    drawFishShadow(ctx, x, y, 74 + i * 16, i % 2 ? Math.PI : 0, 0.20);
  }
  // Paper lanterns drifting off the pier, each trailing a reflection.
  for (let i = 0; i < 4; i++) {
    const lx = 452 + i * 128 + Math.sin(state.t * 0.35 + i * 2.2) * 18;
    const ly = WY + 128 + (i % 2) * 74 + Math.sin(state.t * 1.5 + i) * 3;
    ctx.fillStyle = 'rgba(255,184,77,0.28)';
    ctx.fillRect(lx - 13, ly + 13, 26, 3);
    ctx.fillRect(lx - 8, ly + 20, 16, 2.4);
    lantern(ctx, lx, ly, 10, state.t, i * 1.7);
  }
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(220,242,255,${0.55 * (1 - r.age / 1.6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawFeature(ctx, state) {
  const spot = spotOf(state);
  const t = state.t;
  if (spot.feature === 'falls') {
    ctx.fillStyle = '#2c4a58';
    ctx.beginPath();
    ctx.moveTo(W - 150, WY + 4); ctx.lineTo(W - 118, 120); ctx.lineTo(W, 84); ctx.lineTo(W, WY + 4);
    ctx.closePath(); ctx.fill();
    const fall = ctx.createLinearGradient(0, 110, 0, WY);
    fall.addColorStop(0, 'rgba(230,246,255,0.95)');
    fall.addColorStop(1, 'rgba(170,220,240,0.75)');
    ctx.fillStyle = fall;
    ctx.fillRect(W - 96, 118, 34, WY - 118);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 8; i++) {
      const y = 130 + ((t * 260 + i * 44) % (WY - 140));
      ctx.fillRect(W - 92 + hash(i * 3) * 24, y, 3, 26);
    }
    for (let i = 0; i < 14; i++) {
      const x = W - 120 + hash(i * 71) * 110;
      ctx.fillStyle = 'rgba(240,250,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(x, WY + 8 + hash(i * 73) * 16, 16 + hash(i) * 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (spot.feature === 'reeds' || spot.feature === 'mangrove') {
    for (let i = 0; i < 30; i++) {
      const x = 380 + hash(i * 79 + state.spot) * (W - 400);
      if (x < 430 && i % 3) continue;
      const h = 52 + hash(i * 83) * 76;
      const sway = Math.sin(t * 1.5 + i) * 5;
      ctx.strokeStyle = spot.feature === 'mangrove' ? '#12263a' : '#2c6e4a';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.h - 6);
      ctx.quadraticCurveTo(x + sway * 0.4, VIEW.h - h * 0.6, x + sway, VIEW.h - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#7a4a2c';
        ctx.beginPath(); ctx.ellipse(x + sway, VIEW.h - h - 8, 4, 13, sway * 0.02, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 440 + hash(i * 89) * (W - 500);
      const y = WY + 96 + hash(i * 97) * 130;
      ctx.fillStyle = spot.feature === 'mangrove' ? '#1a3c34' : '#3c8a5c';
      ctx.beginPath(); ctx.ellipse(x, y, 30 + hash(i) * 22, 9, 0, 0, Math.PI * 2); ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#f2a8c0';
        for (let p = 0; p < 5; p++) {
          ctx.beginPath();
          ctx.ellipse(x + Math.cos(p * 1.26) * 7, y - 6 + Math.sin(p * 1.26) * 3, 6, 3.4, p, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  if (spot.feature === 'mangrove') {
    ctx.fillStyle = '#0e2036';
    for (const bx of [812, 856]) {
      ctx.fillRect(bx, WY - 190, 16, 210);
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = '#0e2036';
        ctx.lineWidth = 7 - i;
        ctx.beginPath();
        ctx.moveTo(bx + 8, WY + 6);
        ctx.quadraticCurveTo(bx - 34 + i * 18, WY + 42, bx - 52 + i * 26, WY + 86);
        ctx.stroke();
      }
      pine(ctx, bx + 8, WY - 150, 150, '#0e2036');
    }
    ctx.fillStyle = '#ffe89a';
    for (let i = 0; i < 34; i++) {
      const x = 360 + hash(i * 101) * (W - 380) + Math.sin(t * 0.9 + i * 2.4) * 16;
      const y = WY - 120 + hash(i * 103) * 190 + Math.cos(t * 1.2 + i) * 10;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i * 1.7));
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (spot.feature === 'reef') {
    for (const [x, s] of [[820, 90], [896, 130], [760, 56]]) {
      ctx.fillStyle = '#6e3444';
      ctx.beginPath();
      ctx.moveTo(x - s, WY + 26);
      ctx.lineTo(x - s * 0.4, WY - s * 0.72);
      ctx.lineTo(x + s * 0.25, WY - s * 0.5);
      ctx.lineTo(x + s, WY + 26);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,200,0.75)';
      ctx.beginPath(); ctx.ellipse(x, WY + 22, s * 0.95, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (spot.feature === 'abyss') {
    for (const [x, s] of [[852, 120], [770, 70]]) {
      ctx.fillStyle = '#0a1834';
      ctx.beginPath();
      ctx.moveTo(x - s, WY + 30); ctx.lineTo(x, WY - s * 0.9); ctx.lineTo(x + s, WY + 30);
      ctx.closePath(); ctx.fill();
      lantern(ctx, x, WY - s * 0.9 - 16, 8, t, x);
    }
  }
}

function drawPierAndAngler(ctx, state) {
  const t = state.t;
  const deckY = 486;
  // Posts and planks.
  ctx.fillStyle = '#3a2a20';
  for (const x of [26, 116, 206, 296, 356]) ctx.fillRect(x, deckY, 15, VIEW.h - deckY);
  ctx.fillStyle = '#6e4a2e';
  ctx.fillRect(0, deckY - 14, 392, 16);
  ctx.fillStyle = '#7f5836';
  for (let x = 2; x < 392; x += 34) ctx.fillRect(x, deckY - 14, 30, 5);
  ctx.strokeStyle = 'rgba(30,18,10,0.6)';
  ctx.lineWidth = 2;
  for (let x = 34; x < 392; x += 34) { ctx.beginPath(); ctx.moveTo(x, deckY - 14); ctx.lineTo(x, deckY + 2); ctx.stroke(); }
  // Crates, bucket, coiled rope.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(36, deckY - 58, 46, 44);
  ctx.fillRect(48, deckY - 94, 38, 38);
  ctx.strokeStyle = '#5e3f22';
  ctx.strokeRect(36, deckY - 58, 46, 44);
  ctx.strokeRect(48, deckY - 94, 38, 38);
  ctx.fillStyle = '#4a6e7e';
  ctx.beginPath();
  ctx.moveTo(306, deckY - 14); ctx.lineTo(314, deckY - 48); ctx.lineTo(344, deckY - 48); ctx.lineTo(352, deckY - 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(140, deckY - 16, 26, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(140, deckY - 20, 18, 5, 0, 0, Math.PI * 2); ctx.stroke();

  // Lantern poles and the string of lights over the pier.
  ctx.fillStyle = '#2c2018';
  ctx.fillRect(80, deckY - 196, 8, 196);
  ctx.fillRect(190, deckY - 226, 8, 226);
  ctx.fillRect(302, deckY - 196, 8, 196);
  ctx.strokeStyle = 'rgba(20,16,24,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(84, deckY - 192);
  ctx.quadraticCurveTo(194, deckY - 158, 306, deckY - 192);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    const x = 84 + (306 - 84) * k;
    const y = (deckY - 192) + Math.sin(k * Math.PI) * 30 + 12;
    lantern(ctx, x, y, 9.5, t, i * 1.3);
  }
  lantern(ctx, 194, deckY - 238, 13, t, 4);

  // The angler: hat, coat, boots, leaning into the fight.
  const lean = state.phase === 'fight' ? -0.10 - (state.hooked.tension / 100) * 0.10
    : state.phase === 'charge' ? 0.10 : 0.02;
  const ax = 238;
  const ay = deckY - 14;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(lean);
  ctx.fillStyle = '#22303e';
  ctx.fillRect(-13, -58, 11, 58); // legs
  ctx.fillRect(4, -58, 11, 58);
  ctx.fillStyle = '#141c26';
  ctx.fillRect(-16, -6, 17, 7);
  ctx.fillRect(3, -6, 17, 7);
  const coat = ctx.createLinearGradient(0, -132, 0, -52);
  coat.addColorStop(0, '#c94f30');
  coat.addColorStop(1, '#93351f');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-19, -52);
  ctx.quadraticCurveTo(-22, -112, -12, -130);
  ctx.lineTo(15, -130);
  ctx.quadraticCurveTo(23, -104, 19, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c894';
  ctx.beginPath(); ctx.arc(2, -144, 14.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b84d';
  ctx.beginPath(); ctx.ellipse(2, -154, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -162, 15, 10, 0, Math.PI, 0); ctx.fill();
  // Arms to the rod grip.
  ctx.strokeStyle = '#a83f24';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -118); ctx.lineTo(44, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -104); ctx.lineTo(34, -82); ctx.stroke();
  ctx.fillStyle = '#f2c894';
  ctx.beginPath(); ctx.arc(45, -95, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod, bent by tension or by the cast charge.
  const grip = { x: ax + 44, y: ay - 96 };
  const bend = state.phase === 'fight' ? state.hooked.tension / 100
    : state.phase === 'charge' ? state.power / 130 : 0.12;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend * 34 };
  ctx.strokeStyle = '#2c2018';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(grip.x - 22, grip.y + 16);
  ctx.quadraticCurveTo(grip.x + 62, grip.y - 66 + bend * 30, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(grip.x + 30, grip.y - 44 + bend * 14);
  ctx.quadraticCurveTo(grip.x + 74, grip.y - 72 + bend * 32, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 8, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e5226';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 8, 4.5, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function drawLineAndTackle(ctx, state, tip) {
  const t = state.t;
  const lineTo = (x, y, sag, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + x) / 2, (tip.y + y) / 2 + sag, x, y);
    ctx.stroke();
  };
  if (state.phase === 'aim' || state.phase === 'charge') {
    // Aim ring on the water with a distance read-out.
    const ringY = WY + 34 + (state.aimX - 400) * 0.10;
    const pulse = 1 + Math.sin(t * 4) * 0.07;
    ctx.strokeStyle = 'rgba(255,217,138,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(state.aimX, ringY, 44 * pulse, 13 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(state.aimX, ringY, 24 * pulse, 7 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff3d8';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round((state.aimX - 330) / 6.4)} m`, state.aimX, ringY + 34);
    lineTo(state.aimX, ringY, 60, 'rgba(255,255,255,0.28)', 1.4);
    drawFishShadow(ctx, state.aimX + Math.sin(t * 0.8) * 40, ringY + 42, 86, Math.sin(t * 0.8) > 0 ? 0 : Math.PI, 0.34);
  }
  if (state.phase === 'castfly' && state.castAnim) {
    const c = state.castAnim;
    const k = Math.min(1, c.t);
    const x = c.fromX + (c.toX - c.fromX) * k;
    const y = c.fromY + (c.toY - c.fromY) * k - Math.sin(k * Math.PI) * 150;
    lineTo(x, y, 26, 'rgba(255,255,255,0.85)', 1.8);
    ctx.fillStyle = '#ff5c48';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d8';
    ctx.beginPath(); ctx.arc(x, y - 4, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if ((state.phase === 'wait' || state.phase === 'bite') && state.bobber) {
    const b = state.bobber;
    const bobY = b.y + Math.sin(t * 2.6) * 2.4 + b.dip * 13;
    lineTo(b.x, bobY - 8, 34, 'rgba(255,255,255,0.8)', 1.8);
    drawFishShadow(ctx, b.x + Math.sin(t * 1.1) * 26, b.y + 40, 96, Math.sin(t * 1.1) > 0 ? 0 : Math.PI, 0.4);
    ctx.fillStyle = '#ff5c48';
    ctx.beginPath(); ctx.arc(b.x, bobY, 8, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fff8ec';
    ctx.beginPath(); ctx.arc(b.x, bobY, 8, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#2c2018';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, bobY - 8); ctx.lineTo(b.x, bobY - 22); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(b.x, bobY - 24, 3.6, 0, Math.PI * 2); ctx.fill();
    if (state.phase === 'bite') {
      const pop = 1 + Math.sin(t * 16) * 0.12;
      ctx.save();
      ctx.translate(b.x, bobY - 74);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#ffcf3f';
      ctx.strokeStyle = '#7a2c10';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7a2c10';
      ctx.font = '900 40px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 2);
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 25px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
      ctx.fillText('BITE! CLICK / SPACE!', b.x, bobY - 122);
      ctx.shadowBlur = 0;
    }
  }
  if (state.phase === 'fight' && state.hooked) {
    const h = state.hooked;
    const tense = h.tension / 100;
    const color = h.tension > 82 ? '#ff5c48' : h.tension > 55 ? '#ffd98a' : 'rgba(255,255,255,0.92)';
    const shakeX = h.shake ? Math.sin(t * 60) * h.shake * 4 : 0;
    lineTo(h.x + shakeX, h.y - 6, 44 * (1 - tense), color, 1.6 + tense * 1.8);
    const len = 96 + Math.min(120, h.kg * 7);
    const angle = h.mode === 'leap'
      ? -0.9 + Math.min(1, h.leapT) * 1.7
      : Math.sin(t * 5) * 0.16;
    drawFish(ctx, h.x, h.y, len, angle, h.species, { flip: h.mode !== 'leap' && h.dir < 0, wiggle: t * 11 });
    // Mood banner over the fish: the read the player must make.
    const mode = FISH_MODES[h.mode];
    ctx.font = '900 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = mode.label;
    const tw = ctx.measureText(label).width + 34;
    const lx = Math.max(tw / 2 + 8, Math.min(W - tw / 2 - 8, h.x));
    const ly = Math.max(64, h.y - len * 0.62 - 44);
    ctx.fillStyle = 'rgba(10,20,36,0.78)';
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly - 24, tw, 40, 12); ctx.fill();
    ctx.strokeStyle = mode.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(lx - tw / 2, ly - 24, tw, 40, 12); ctx.stroke();
    ctx.fillStyle = mode.color;
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx, ly - 3);
    ctx.textBaseline = 'alphabetic';
  }
}

function drawWeather(ctx, state) {
  const t = state.t;
  if (state.weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(200,228,255,0.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (hash(i * 107) * (W + 120) + t * 130) % (W + 120) - 60;
      const y = (hash(i * 109) * VIEW.h + t * 620) % VIEW.h;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,34,58,0.22)';
    ctx.fillRect(0, 0, W, VIEW.h);
  }
  if (state.weather.id === 'fog') {
    for (let i = 0; i < 7; i++) {
      const y = 120 + i * 62;
      const x = ((t * (9 + i * 3)) % (W + 500)) - 250;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 300);
      g.addColorStop(0, 'rgba(232,240,244,0.34)');
      g.addColorStop(1, 'rgba(232,240,244,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 320, y - 90, 640, 180);
    }
  }
  if (state.weather.id === 'wind') {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = ((hash(i * 113) * (W + 300) + t * 240) % (W + 300)) - 150;
      const y = 70 + hash(i * 127) * 300;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 42, y - 9, x + 88, y);
      ctx.stroke();
    }
  }
}

function drawPowerBar(ctx, state) {
  if (state.phase !== 'charge' && state.phase !== 'aim') return;
  const x = 470; const y = VIEW.h - 62; const w = 420; const h = 24;
  const ideal = idealPower(state);
  const sweet = rodOf(state).sweet;
  ctx.fillStyle = 'rgba(10,20,36,0.80)';
  ctx.beginPath(); ctx.roundRect(x - 14, y - 38, w + 28, h + 52, 13); ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.font = '800 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.phase === 'charge' ? 'RELEASE IN THE GOLD!' : 'CAST POWER — hold CLICK / SPACE', x, y - 13);
  ctx.fillStyle = '#24344c';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  const gx = x + ((ideal - sweet) / 100) * w;
  const gw = (sweet * 2 / 100) * w;
  ctx.fillStyle = '#ffc94d';
  ctx.fillRect(gx, y, gw, h);
  ctx.fillStyle = '#fff3d8';
  ctx.fillRect(x + (ideal / 100) * w - 2, y - 3, 4, h + 6);
  if (state.phase === 'charge') {
    const px = x + (state.power / 100) * w;
    ctx.fillStyle = Math.abs(state.power - ideal) <= sweet ? '#7fd08c' : '#ff7a5c';
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(8, (state.power / 100) * w), h, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 2.5, y - 6, 5, h + 12);
  }
}

export function drawScene(ctx, state) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, VIEW.h); ctx.clip();
  drawSky(ctx, state);
  drawWater(ctx, state);
  drawFeature(ctx, state);
  const tip = drawPierAndAngler(ctx, state);
  drawLineAndTackle(ctx, state, tip);
  // Splash particles.
  for (const p of state.particles) {
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawWeather(ctx, state);
  // Title plate, small enough to stay out of the water.
  ctx.fillStyle = 'rgba(10,20,36,0.62)';
  ctx.beginPath(); ctx.roundRect(18, 16, 374, 64, 14); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '900 31px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LANTERN TIDE', 34, 50);
  ctx.fillStyle = '#dcebf2';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`${spotOf(state).name} · ${spotOf(state).sub}`, 35, 71);
  drawPowerBar(ctx, state);
  // Message ribbon along the bottom of the scene.
  ctx.fillStyle = 'rgba(10,20,36,0.82)';
  ctx.beginPath(); ctx.roundRect(18, VIEW.h - 52, 430, 38, 11); ctx.fill();
  ctx.fillStyle = state.messageKind === 'alert' ? '#ffcf3f'
    : state.messageKind === 'warn' ? '#ff9a7a'
      : state.messageKind === 'good' ? '#9fe8a8' : '#e8f2f6';
  ctx.font = '700 16.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let msg = state.message;
  while (ctx.measureText(msg).width > 402 && msg.length > 8) msg = msg.slice(0, -2);
  if (msg !== state.message) msg = `${msg.trim()}…`;
  ctx.fillText(msg, 32, VIEW.h - 27);
  ctx.restore();
}
