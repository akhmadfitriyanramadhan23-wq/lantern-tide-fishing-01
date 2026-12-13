// Lantern Tide entry point: canvas scaling, mouse/keyboard input, the fixed
// simulation step and button routing between scene, HUD and overlays.
import { VIEW, createState, say, stepAmbient, nextDay, spotOf } from './state.js';
import { beginCharge, stepCharge, releaseCast, stepCastFlight, stepWait, stepBite, strikeHook, reelInEmpty } from './cast.js';
import { stepFight } from './fight.js';
import { drawScene } from './render-water.js';
import { drawHud, drawOverlays } from './hud.js';
import { GEAR_ROWS, BAITS } from './gear.js';
import { stageShot } from './shots.js';
import { initAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const state = createState(seed);
const shot = params.get('shot');
if (shot) stageShot(state, shot);

let scale = 1;
let offsetX = 0;
let offsetY = 0;
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  scale = Math.min(canvas.width / VIEW.w, canvas.height / VIEW.h);
  offsetX = (canvas.width - VIEW.w * scale) / 2;
  offsetY = (canvas.height - VIEW.h * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

const input = { held: false, space: false };
const reeling = () => input.held || input.space;

function toGame(event) {
  return {
    x: (event.clientX - offsetX) / scale,
    y: (event.clientY - offsetY) / scale,
  };
}

function pressButton(id) {
  if (id === 'ledger') { state.overlay = state.overlay === 'ledger' ? null : 'ledger'; return true; }
  if (id === 'spots') { state.overlay = state.overlay === 'spots' ? null : 'spots'; return true; }
  if (id === 'close') { state.overlay = null; return true; }
  if (id === 'keep') {
    state.phase = 'aim'; state.card = null;
    say(state, spotOf(state).bark);
    return true;
  }
  if (id === 'nextday') { nextDay(state); return true; }
  if (id.startsWith('buy-')) {
    const row = GEAR_ROWS.find((r) => r.key === id.slice(4));
    const next = row.items[state.gear[row.key] + 1];
    if (next && state.coins >= next.price) {
      state.coins -= next.price;
      state.gear[row.key] += 1;
      say(state, `${next.name} in hand. ${next.note}.`, 'good');
      sfx.coin();
    } else if (next) say(state, `Need ${next.price - state.coins} more coins for the ${next.name}.`, 'warn');
    return true;
  }
  if (id.startsWith('bait-')) {
    const i = Number(id.slice(5));
    const bait = BAITS[i];
    if (!state.ownedBait[i]) {
      if (state.coins < bait.price) { say(state, `Need ${bait.price - state.coins} more coins for ${bait.name}.`, 'warn'); return true; }
      state.coins -= bait.price;
      state.ownedBait[i] = true;
      sfx.coin();
    }
    state.gear.bait = i;
    say(state, `${bait.name} on the hook — ${bait.note}.`, 'good');
    return true;
  }
  if (id.startsWith('spot-')) {
    state.spot = Number(id.slice(5));
    state.overlay = null;
    state.phase = 'aim';
    state.bobber = null;
    state.hooked = null;
    say(state, `${spotOf(state).name}. ${spotOf(state).bark}`);
    return true;
  }
  return false;
}

function pressAction() {
  initAudio();
  if (state.overlay) return;
  if (state.phase === 'aim') beginCharge(state);
  else if (state.phase === 'wait' || state.phase === 'bite') strikeHook(state);
  else if (state.phase === 'card') pressButton('keep');
  else if (state.phase === 'dayend') pressButton('nextday');
}

canvas.addEventListener('mousemove', (event) => {
  const p = toGame(event);
  if (p.x < VIEW.sceneW) state.aimX = Math.max(400, Math.min(900, p.x));
});
canvas.addEventListener('mousedown', (event) => {
  const p = toGame(event);
  const hit = [...state.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { initAudio(); pressButton(hit.id); return; }
  input.held = true;
  pressAction();
});
window.addEventListener('mouseup', () => {
  if (input.held && state.phase === 'charge') releaseCast(state);
  input.held = false;
});
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  reelInEmpty(state);
});
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ') {
    event.preventDefault();
    input.space = true;
    pressAction();
  } else if (key === 's' || key === 'b') pressButton('ledger');
  else if (key === 'm') pressButton('spots');
  else if (key === 'escape') state.overlay = null;
  else if (key === 'r') reelInEmpty(state);
  else if (key >= '1' && key <= '6') {
    const i = Number(key) - 1;
    if (i < state.unlocked) pressButton(`spot-${i}`);
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') {
    if (state.phase === 'charge') releaseCast(state);
    input.space = false;
  }
});

function step(dt) {
  stepAmbient(state, dt);
  if (state.overlay || state.phase === 'card' || state.phase === 'dayend') return;
  if (state.phase === 'charge') stepCharge(state, dt);
  else if (state.phase === 'castfly') stepCastFlight(state, dt);
  else if (state.phase === 'wait') stepWait(state, dt);
  else if (state.phase === 'bite') stepBite(state, dt);
  else if (state.phase === 'fight') stepFight(state, dt, reeling());
  if (state.stamina <= 0 && state.phase === 'aim') {
    state.clock = Math.max(state.clock, 22);
    state.phase = 'dayend';
    state.grade = state.dayValue >= 620 ? 'A' : state.dayValue >= 420 ? 'B' : state.dayValue >= 260 ? 'C' : 'D';
    state.bark = 'Arms like wet rope. The lanterns will keep.';
  }
}

function render() {
  ctx.fillStyle = '#071222';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  state.buttons = [];
  drawScene(ctx, state);
  drawHud(ctx, state);
  drawOverlays(ctx, state);
  ctx.restore();
  status.textContent = state.message;
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!state.shot) {
    accumulator += dt;
    while (accumulator >= 1 / 60) {
      step(1 / 60);
      accumulator -= 1 / 60;
    }
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
