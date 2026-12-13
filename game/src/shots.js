// Deterministic screenshot scenes behind ?shot=1..4&seed=N. Each one stages a
// real mid-game state — a leaping fight, a night bite, the full ledger and a
// legendary catch — with the clock frozen so the frame never changes.
import { VIEW } from './state.js';
import { WEATHERS } from './spots.js';
import { speciesById } from './species.js';

function fillCollection(state, ids) {
  ids.forEach((id, i) => {
    state.collection[id] = { count: 1 + (i % 5), bestKg: Math.round((0.6 + i * 0.37) * 10) / 10 };
  });
}

function logOf(entries) {
  return entries.map(([id, kg, value]) => ({
    name: speciesById(id).name, kg, value, rarity: speciesById(id).rarity, spot: '',
  }));
}

function frozenSplash(state, x, y) {
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.8;
    const v = 50 + state.rng() * 170;
    state.particles.push({
      x: x + Math.cos(a) * v * 0.32, y: y + Math.sin(a) * v * 0.32 + 26,
      vx: 0, vy: 0, life: 9, age: state.rng() * 2, r: 1.8 + state.rng() * 2.6, color: '#e8f6ff',
    });
  }
  state.ripples.push({ x, y: y + 52, r: 54, age: 0.7 });
  state.ripples.push({ x, y: y + 52, r: 30, age: 0.35 });
}

export function stageShot(state, name) {
  state.shot = name;
  if (name === '2') {
    // Night bite in the mangroves, rain stippling the black water.
    state.t = 8.2;
    state.spot = 3; state.unlocked = 4;
    state.clock = 20.4; state.day = 3;
    state.weather = WEATHERS[1];
    state.phase = 'bite'; state.biteTimer = 0.8;
    state.bobber = { x: 716, y: VIEW.waterY + 74, dip: 1 };
    state.coins = 642; state.caught = 23; state.dayCaught = 6;
    state.dayValue = 438; state.rivalScore = 501; state.bestKg = 6.8;
    state.stamina = 58; state.escaped = 3;
    state.gear = { rod: 1, reel: 1, line: 1, bait: 2 };
    state.ownedBait = [true, true, true, false, false];
    state.questProgress = [5, 210, 2, 5, 0, 0];
    state.bark = 'Sera lands a copper carp. The board ticks up.';
    state.log = logOf([['eel', 2.1, 71], ['mudcat', 2.8, 34], ['carp', 3.4, 54], ['arowana', 3.1, 183]]);
    fillCollection(state, ['minnow', 'perch', 'dace', 'mudcat', 'bluegill', 'carp', 'trout', 'pike', 'koi', 'eel', 'bass', 'arowana']);
    state.message = 'BITE! Click or SPACE — hook it now!';
    state.messageKind = 'alert';
    state.ripples.push({ x: 716, y: VIEW.waterY + 82, r: 46, age: 0.6 });
    state.ripples.push({ x: 716, y: VIEW.waterY + 82, r: 24, age: 0.3 });
    return;
  }
  if (name === '3') {
    // The harbour ledger: tackle shop, bait shelf and the species logbook.
    state.t = 5.6;
    state.spot = 1; state.unlocked = 3;
    state.clock = 10.2; state.day = 4;
    state.weather = WEATHERS[0];
    state.phase = 'aim'; state.overlay = 'ledger';
    state.coins = 864; state.caught = 41; state.dayCaught = 9;
    state.dayValue = 512; state.rivalScore = 466; state.bestKg = 8.4;
    state.stamina = 66; state.escaped = 5;
    state.gear = { rod: 2, reel: 2, line: 1, bait: 3 };
    state.ownedBait = [true, true, true, true, false];
    state.questProgress = [5, 512, 1, 0, 0, 0];
    state.bark = 'The crowd drifts toward Sera’s lantern.';
    state.log = logOf([['pike', 4.2, 82], ['tiger', 1.6, 42], ['bluegill', 0.8, 9], ['carp', 3.9, 62]]);
    fillCollection(state, ['minnow', 'perch', 'dace', 'mudcat', 'bluegill', 'carp', 'trout', 'pike',
      'koi', 'eel', 'bass', 'snapper', 'tiger', 'frost', 'salmon', 'arowana', 'squidfish']);
    state.message = 'Sell the catch, sharpen the tackle.';
    return;
  }
  if (name === '4') {
    // Old Mother of Lanterns, landed at last in the Starfall Abyss.
    state.t = 14.8;
    state.spot = 5; state.unlocked = 6;
    state.clock = 21.1; state.day = 7;
    state.weather = WEATHERS[2];
    state.phase = 'card';
    state.card = { species: speciesById('mother'), kg: 24.8, value: 2202, unlockedName: null };
    state.coins = 3420; state.caught = 57; state.dayCaught = 11;
    state.dayValue = 2418; state.rivalScore = 1904; state.bestKg = 24.8;
    state.stamina = 31; state.escaped = 9;
    state.gear = { rod: 3, reel: 3, line: 2, bait: 4 };
    state.ownedBait = [true, true, true, true, true];
    state.questProgress = [5, 512, 2, 8, 3, 1];
    state.bark = 'Sera Vane takes her hat off. The whole bay saw that.';
    state.log = logOf([['mother', 24.8, 2202], ['ghost', 1.4, 128], ['abyss', 7.6, 842], ['eel', 2.6, 88]]);
    fillCollection(state, ['minnow', 'perch', 'dace', 'mudcat', 'bluegill', 'carp', 'trout', 'pike',
      'koi', 'eel', 'bass', 'snapper', 'sturgeon', 'arowana', 'marlin', 'ghost', 'squidfish',
      'salmon', 'ray', 'tiger', 'frost', 'abyss', 'phoenix', 'mother']);
    state.collection.mother = { count: 1, bestKg: 24.8 };
    state.message = 'Old Mother of Lanterns. The story is finished.';
    state.messageKind = 'good';
    return;
  }
  // Shot 1, the cover: a Phoenix Koi leaping on a singing line at dusk.
  state.t = 12.4;
  state.spot = 0; state.unlocked = 1;
  state.clock = 17.6; state.day = 2;
  state.weather = WEATHERS[0];
  state.phase = 'fight';
  const species = speciesById('phoenix');
  state.hooked = {
    species, kg: 9.4, dist: 58, startDist: 74, tension: 78,
    stamina: 52, maxStamina: 130, mode: 'leap', modeTimer: 0.5,
    x: 677, y: VIEW.waterY + 44 - 148, leapT: 0.5, dir: 1, shake: 0,
  };
  state.coins = 1284; state.caught = 14; state.dayCaught = 8;
  state.dayValue = 612; state.rivalScore = 548; state.bestKg = 6.2;
  state.stamina = 72; state.escaped = 2;
  state.gear = { rod: 2, reel: 1, line: 1, bait: 3 };
  state.ownedBait = [true, true, true, true, false];
  state.questProgress = [4, 0, 0, 0, 0, 0];
  state.bark = 'Sera Vane is humming. That usually costs you.';
  state.log = logOf([['koi', 4.6, 176], ['carp', 3.8, 60], ['perch', 1.0, 10], ['minnow', 0.3, 3]]);
  fillCollection(state, ['minnow', 'perch', 'dace', 'carp', 'koi', 'bluegill', 'mudcat', 'tiger']);
  state.message = 'It leaps! Tight line — ease off on the surge.';
  state.messageKind = 'alert';
  frozenSplash(state, 677, VIEW.waterY + 6);
}
