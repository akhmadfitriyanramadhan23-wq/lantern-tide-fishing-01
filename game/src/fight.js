// The fight: a hooked fish cycles through readable moods — it rests, runs,
// surges and leaps. Reel while it rests, give line while it surges, and keep
// the tension needle out of the red or the line parts. Mashing loses fish.
import { VIEW, reelOf, lineOf, say, splash, recordCatch, advanceClock } from './state.js';
import { fishValue } from './species.js';
import { sfx } from './audio.js';

export const FISH_MODES = {
  rest: { label: 'RESTING — REEL!', color: '#7fd08c' },
  run: { label: 'RUNNING — steady…', color: '#ffd98a' },
  surge: { label: 'SURGE! RELEASE!', color: '#ff7a5c' },
  leap: { label: 'LEAPING!', color: '#5db9e8' },
};

export function startFight(state, species, kg) {
  const dist = state.bobber ? Math.max(34, (state.bobber.x - 330) / 6.4) : 62;
  state.hooked = {
    species, kg,
    dist, startDist: dist,
    tension: 34,
    stamina: 46 + species.fight * 42 + kg * 2.2,
    maxStamina: 46 + species.fight * 42 + kg * 2.2,
    mode: 'run', modeTimer: 1.1,
    x: state.bobber ? state.bobber.x : 700,
    y: VIEW.waterY + 66,
    leapT: 0, dir: 1, shake: 0,
  };
  state.phase = 'fight';
  state.bobber = null;
  splash(state, state.hooked.x, VIEW.waterY + 40, 22);
  sfx.hook();
}

function nextMode(state, h) {
  const tired = h.stamina / h.maxStamina;
  const roll = state.rng();
  if (tired < 0.25) h.mode = roll < 0.62 ? 'rest' : roll < 0.85 ? 'run' : 'leap';
  else if (roll < 0.30) h.mode = 'rest';
  else if (roll < 0.58) h.mode = 'run';
  else if (roll < 0.84) h.mode = 'surge';
  else h.mode = 'leap';
  h.modeTimer = h.mode === 'leap' ? 0.85 : 1.0 + state.rng() * 1.5;
  if (h.mode === 'leap') { h.leapT = 0; sfx.leap(); }
  if (h.mode === 'surge') sfx.surge();
}

export function stepFight(state, dt, reeling) {
  const h = state.hooked;
  if (!h) return;
  const pull = reelOf(state).pull;
  const strength = lineOf(state).strength;
  h.modeTimer -= dt;
  if (h.modeTimer <= 0) nextMode(state, h);

  const fight = h.species.fight;
  if (h.mode === 'surge') {
    h.dist += dt * (7 + fight * 5) * (reeling ? 0.35 : 1);
    h.tension += dt * (reeling ? 44 + fight * 22 : 7);
  } else if (h.mode === 'run') {
    h.dist += dt * (2.5 + fight * 2.4) * (reeling ? 0.2 : 1);
    h.tension += dt * (reeling ? 16 + fight * 9 : -16);
  } else if (h.mode === 'leap') {
    h.leapT += dt / 0.85;
    h.tension += dt * (reeling ? 26 : -22);
  } else { // rest: the window to gain line
    h.tension += dt * (reeling ? 9 : -30);
  }
  if (reeling && h.mode !== 'surge') {
    const gain = dt * (8.5 * pull) * (h.mode === 'rest' ? 1.5 : 1);
    h.dist -= gain;
    h.stamina -= dt * (h.tension > 18 && h.tension < 82 ? 13 : 6) * pull;
    if (Math.random() < dt * 9) sfx.reel();
  }
  if (!reeling) h.stamina -= dt * 1.6;
  h.tension = Math.max(0, h.tension);
  h.dist = Math.max(0, Math.min(112, h.dist));
  state.stamina = Math.max(0, state.stamina - dt * (reeling ? 1.5 : 0.5));

  // Fish position on the water follows its distance from the pier.
  const targetX = 352 + h.dist * 5.6;
  h.dir = targetX >= h.x ? 1 : -1;
  h.x += (targetX - h.x) * Math.min(1, dt * 2.6);
  if (h.mode === 'leap') {
    const lt = Math.min(1, h.leapT);
    h.y = VIEW.waterY + 44 - Math.sin(lt * Math.PI) * 148;
    if (lt > 0.92 && h.leapT < 1.05) splash(state, h.x, VIEW.waterY + 46, 18);
  } else {
    h.y = VIEW.waterY + 58 + Math.sin(state.t * 3.1) * 7;
    if (state.rng() < dt * 2.2) splash(state, h.x, VIEW.waterY + 44, 5);
  }
  h.shake = h.tension > 80 ? (h.tension - 80) / 20 : 0;

  if (h.tension >= strength) return loseFish(state, 'The line sang, then parted. It is gone with your bait.');
  if (h.dist >= 111) return loseFish(state, 'It reached the deep channel and shook the hook.');
  if (h.dist <= 3.5) return landFish(state);
  if (h.stamina <= 0 && h.dist <= 16) return landFish(state);
}

function loseFish(state, text) {
  const h = state.hooked;
  splash(state, h.x, VIEW.waterY + 44, 26);
  state.escaped += 1;
  state.hooked = null;
  state.phase = 'aim';
  say(state, text, 'warn');
  sfx.snap();
  advanceClock(state, 0.12);
}

function landFish(state) {
  const h = state.hooked;
  const value = fishValue(h.species, h.kg);
  const unlockedName = recordCatch(state, h.species, h.kg, value);
  state.card = { species: h.species, kg: h.kg, value, unlockedName };
  state.hooked = null;
  state.phase = 'card';
  splash(state, 392, VIEW.waterY + 30, 30, '#ffe8b0');
  sfx.catchFish(h.species.rarity);
  advanceClock(state, 0.14);
}
