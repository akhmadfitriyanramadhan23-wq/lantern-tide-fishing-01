// One mutable game state plus the day/tournament bookkeeping around it:
// clock, stamina, coins, the catch log, collection, quests and Sera's score.
import { SPOTS, WEATHERS, RIVAL, hourName } from './spots.js';
import { RODS, REELS, LINES, BAITS } from './gear.js';

export const VIEW = { w: 1280, h: 720, sceneW: 952, hudX: 952, hudW: 328, waterY: 452 };

export function makeRng(seed) {
  let s = (seed >>> 0) || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createState(seed = 7) {
  return {
    rng: makeRng(seed),
    seed,
    t: 0, // animation clock, seconds
    phase: 'aim', // aim | charge | castfly | wait | bite | fight | card | dayend
    overlay: null, // null | ledger | spots
    spot: 0,
    unlocked: 1,
    questProgress: SPOTS.map(() => 0),
    clock: 17.4, // a dusk start, lanterns already lit
    day: 1,
    weather: WEATHERS[0],
    stamina: 100,
    coins: 90,
    caught: 0,
    dayValue: 0,
    dayCaught: 0,
    bestKg: 0,
    rivalScore: 120,
    rivalTimer: 26,
    bark: 'Sera Vane is already on the board. Beat her day.',
    gear: { rod: 0, reel: 0, line: 0, bait: 0 },
    ownedBait: [true, false, false, false, false],
    log: [], // {name, kg, value, rarity, spot}
    collection: {}, // species id -> {count, bestKg}
    aimX: 660,
    power: 0,
    powerDir: 1,
    bobber: null, // {x, y, dip}
    castAnim: null, // {t, fromX, fromY, toX, toY, accuracy}
    waitTimer: 0,
    nibbleTimer: 0,
    biteTimer: 0,
    hooked: null, // {species, kg, dist, tension, stamina, mode, modeTimer, leap}
    card: null, // last landed catch for the catch card
    message: 'Mouse aim · hold CLICK / SPACE to cast.',
    messageKind: 'info',
    particles: [],
    ripples: [],
    buttons: [],
    shot: null,
    grade: null,
    escaped: 0,
  };
}

export const rodOf = (s) => RODS[s.gear.rod];
export const reelOf = (s) => REELS[s.gear.reel];
export const lineOf = (s) => LINES[s.gear.line];
export const baitOf = (s) => BAITS[s.gear.bait];
export const spotOf = (s) => SPOTS[s.spot];
export const hourOf = (s) => hourName(s.clock);

export function clockText(clock) {
  const h = Math.floor(clock);
  const m = Math.floor((clock - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function say(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

export function splash(state, x, y, n = 16, color = '#dff2ff') {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.7;
    const v = 60 + state.rng() * 190;
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.55 + state.rng() * 0.5, age: 0, r: 1.6 + state.rng() * 2.8, color,
    });
  }
  state.ripples.push({ x, y, r: 6, age: 0 });
}

export function stepAmbient(state, dt) {
  state.t += dt;
  for (const p of state.particles) {
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  state.particles = state.particles.filter((p) => p.age < p.life);
  for (const r of state.ripples) { r.age += dt; r.r += 46 * dt; }
  state.ripples = state.ripples.filter((r) => r.age < 1.6);
  // Sera fishes too: her tournament score climbs in uneven bursts.
  if (state.phase !== 'dayend' && !state.shot) {
    state.rivalTimer -= dt;
    if (state.rivalTimer <= 0) {
      state.rivalTimer = 20 + state.rng() * 26;
      const gain = Math.round(14 + state.rng() * 70);
      state.rivalScore += gain;
      state.bark = RIVAL.barks[Math.floor(state.rng() * RIVAL.barks.length)];
    }
  }
}

/** Record a landed fish: coins, log, collection, quest and unlock checks. */
export function recordCatch(state, species, kg, value) {
  state.caught += 1;
  state.dayCaught += 1;
  state.dayValue += value;
  state.coins += value;
  state.bestKg = Math.max(state.bestKg, kg);
  state.log.unshift({ name: species.name, kg, value, rarity: species.rarity, spot: spotOf(state).name });
  state.log = state.log.slice(0, 30);
  const col = state.collection[species.id] || { count: 0, bestKg: 0 };
  col.count += 1;
  col.bestKg = Math.max(col.bestKg, kg);
  state.collection[species.id] = col;

  const spot = spotOf(state);
  const q = spot.quest;
  let progressed = false;
  if (q.kind === 'catch') { state.questProgress[state.spot] += 1; progressed = true; }
  if (q.kind === 'value') { state.questProgress[state.spot] = state.dayValue; progressed = true; }
  if (q.kind === 'rarity' && species.rarity >= q.need) { state.questProgress[state.spot] = q.need; progressed = true; }
  if (q.kind === 'night' && hourOf(state) === 'night') { state.questProgress[state.spot] += 1; progressed = true; }
  if (q.kind === 'mother' && species.id === 'mother') { state.questProgress[state.spot] = 1; progressed = true; }

  let unlockedName = null;
  if (progressed && state.questProgress[state.spot] >= q.need && state.unlocked === state.spot + 1 && state.spot < SPOTS.length - 1) {
    state.unlocked += 1;
    unlockedName = SPOTS[state.spot + 1].name;
  }
  return unlockedName;
}

export function advanceClock(state, hours) {
  state.clock += hours;
  if (state.clock >= 22 && state.phase !== 'fight') endDay(state);
}

export function endDay(state) {
  state.phase = 'dayend';
  state.overlay = null;
  const diff = state.dayValue - state.rivalScore;
  state.grade = state.dayValue >= 900 ? 'S' : state.dayValue >= 620 ? 'A' : state.dayValue >= 420 ? 'B'
    : state.dayValue >= 260 ? 'C' : state.dayValue >= 140 ? 'D' : 'E';
  state.bark = diff > 0
    ? `You beat ${RIVAL.name} by ${diff} coins. She is already retying her flies.`
    : `${RIVAL.name} takes the day by ${-diff} coins. Tomorrow, then.`;
}

export function nextDay(state) {
  state.day += 1;
  state.clock = 6.2;
  state.stamina = 100;
  state.dayValue = 0;
  state.dayCaught = 0;
  state.rivalScore = 90 + Math.round(state.rng() * 80);
  state.weather = WEATHERS[Math.floor(state.rng() * WEATHERS.length)];
  state.phase = 'aim';
  state.card = null;
  state.hooked = null;
  state.bobber = null;
  say(state, `Day ${state.day}. ${state.weather.name} over ${spotOf(state).name} — ${state.weather.note}.`);
}
