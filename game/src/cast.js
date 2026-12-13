// Cast, wait and bite: aim a landing ring on the water, charge power into the
// sweet-spot the rod allows, then read the bobber — nibbles lie, the real
// bite dips hard and shows its "!". Hook inside the window or lose the fish.
import { VIEW, rodOf, baitOf, spotOf, hourOf, say, splash, advanceClock } from './state.js';
import { rollSpecies, rollWeight } from './species.js';
import { startFight } from './fight.js';
import { sfx } from './audio.js';

export const ROD_TIP = { x: 336, y: 286 };

/** Power (0..100) that lands exactly on the aim ring. */
export function idealPower(state) {
  const span = (state.aimX - 400) / 500; // aim 400..900
  return 18 + Math.max(0, Math.min(1, span)) * 74;
}

export function beginCharge(state) {
  if (state.phase !== 'aim' || state.overlay) return;
  state.phase = 'charge';
  state.power = 0;
  state.powerDir = 1;
}

export function stepCharge(state, dt) {
  state.power += state.powerDir * dt * 95;
  if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
  if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
}

export function releaseCast(state) {
  if (state.phase !== 'charge') return;
  const ideal = idealPower(state);
  const err = state.power - ideal;
  const sweet = rodOf(state).sweet;
  const accuracy = Math.abs(err) <= sweet * 0.45 ? 'PERFECT' : Math.abs(err) <= sweet ? 'GOOD' : 'WILD';
  state.lastAccuracy = accuracy; // a perfect landing bends the species odds
  let landX = state.aimX + err * 4.6;
  if (state.weather.id === 'wind') landX += 26 + state.rng() * 30;
  landX = Math.max(392, Math.min(VIEW.sceneW - 36, landX));
  const landY = VIEW.waterY + 34 + (landX - 392) * 0.10 + state.rng() * 26;
  state.castAnim = { t: 0, fromX: ROD_TIP.x, fromY: ROD_TIP.y, toX: landX, toY: landY, accuracy };
  state.phase = 'castfly';
  state.stamina = Math.max(0, state.stamina - 5);
  advanceClock(state, 0.05);
  sfx.cast();
  say(state, accuracy === 'PERFECT' ? 'PERFECT cast — right on the ring!' : accuracy === 'GOOD' ? 'Good cast. Now watch the bobber.' : 'Wild cast — the splash scared the shallows.', accuracy === 'WILD' ? 'warn' : 'good');
}

export function stepCastFlight(state, dt) {
  const c = state.castAnim;
  c.t += dt / 0.72;
  if (c.t >= 1) {
    state.bobber = { x: c.toX, y: c.toY, dip: 0 };
    state.phase = 'wait';
    const bait = baitOf(state);
    const base = 2.6 + state.rng() * 4.6;
    state.waitTimer = base / (bait.bite * state.weather.bite * (c.accuracy === 'PERFECT' ? 1.5 : c.accuracy === 'WILD' ? 0.55 : 1));
    state.nibbleTimer = 0.8 + state.rng() * 1.4;
    splash(state, c.toX, c.toY, 12);
    sfx.plop();
    state.castAnim = null;
  }
}

export function stepWait(state, dt) {
  const b = state.bobber;
  b.dip = Math.max(0, b.dip - dt * 3.2);
  state.nibbleTimer -= dt;
  if (state.nibbleTimer <= 0) {
    state.nibbleTimer = 0.7 + state.rng() * 1.8;
    b.dip = 0.45; // a nibble: the bobber trembles but does not sink
    state.ripples.push({ x: b.x, y: b.y + 4, r: 4, age: 0 });
    sfx.nibble();
  }
  state.waitTimer -= dt;
  if (state.waitTimer <= 0) {
    state.phase = 'bite';
    state.biteTimer = 0.95;
    b.dip = 1;
    splash(state, b.x, b.y, 10);
    sfx.bite();
    say(state, 'BITE! Click or SPACE — hook it now!', 'alert');
  }
}

export function stepBite(state, dt) {
  state.biteTimer -= dt;
  state.bobber.dip = 1;
  if (state.biteTimer <= 0) {
    state.phase = 'wait';
    state.waitTimer = 1.6 + state.rng() * 3.2;
    state.nibbleTimer = 0.6;
    state.bobber.dip = 0;
    say(state, 'Too slow — it spat the bait. Stay ready…', 'warn');
  }
}

/** The hook strike, from click or SPACE, in wait/bite phases. */
export function strikeHook(state) {
  if (state.phase === 'wait') {
    // Striking at a nibble usually scares the fish off.
    if (state.rng() < 0.72) {
      state.waitTimer += 2.4;
      state.bobber.dip = 0;
      splash(state, state.bobber.x, state.bobber.y, 8);
      say(state, 'That was only a nibble — you scared it. Wait for the hard dip.', 'warn');
      sfx.miss();
      return;
    }
    say(state, 'Lucky — it was already on!', 'good');
  }
  if (state.phase !== 'bite' && state.phase !== 'wait') return;
  const accuracy = state.castAnim ? state.castAnim.accuracy : 'GOOD';
  const species = rollSpecies(state.rng, state.spot, hourOf(state), state.weather.id, baitOf(state), state.lastAccuracy || accuracy);
  const kg = rollWeight(state.rng, species);
  startFight(state, species, kg);
  say(state, `Hooked! Something ${kg >= 6 ? 'heavy' : kg >= 2 ? 'strong' : 'quick'} — read its runs.`, 'alert');
}

export function reelInEmpty(state) {
  if (state.phase !== 'wait' && state.phase !== 'bite') return;
  state.phase = 'aim';
  state.bobber = null;
  say(state, `Reeled in. ${spotOf(state).bark}`);
}
