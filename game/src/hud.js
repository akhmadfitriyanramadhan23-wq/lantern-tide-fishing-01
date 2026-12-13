// The harbour ledger HUD: a dense side panel that always shows the spot,
// quest, coins, counted catch, day value, Sera's rival score, line tension,
// gear and the recent log — plus the shop/logbook, spot map, catch card and
// end-of-day summary overlays. Buttons register hit-boxes for main.js.
import { VIEW, spotOf, clockText, hourOf, rodOf, reelOf, lineOf, baitOf } from './state.js';
import { SPOTS, RIVAL } from './spots.js';
import { SPECIES, RARITY } from './species.js';
import { GEAR_ROWS, BAITS } from './gear.js';
import { drawFish } from './render-fish.js';

const HX = VIEW.hudX;
const HW = VIEW.hudW;

function panel(ctx, x, y, w, h, fill = 'rgba(13,28,44,0.94)', stroke = 'rgba(255,201,77,0.35)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, back = '#22344c') {
  ctx.fillStyle = back;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x, y, fw, h, h / 2); ctx.fill();
  }
}

function button(ctx, state, id, x, y, w, h, label, opts = {}) {
  state.buttons.push({ id, x, y, w, h });
  ctx.fillStyle = opts.primary ? '#e8a13c' : opts.disabled ? '#33465e' : '#1d3a56';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffd98a' : 'rgba(160,200,225,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = opts.primary ? '#2c1c08' : opts.disabled ? '#8aa4ba' : '#eaf4fa';
  ctx.font = `800 ${opts.size || 16}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function label(ctx, text, x, y, size = 13, color = '#9fc0d4', align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, state) {
  const x = HX + 14;
  const w = HW - 28;
  ctx.fillStyle = '#0b1a2c';
  ctx.fillRect(HX, 0, HW, VIEW.h);
  const grad = ctx.createLinearGradient(HX, 0, HX, VIEW.h);
  grad.addColorStop(0, '#12283f');
  grad.addColorStop(1, '#081423');
  ctx.fillStyle = grad;
  ctx.fillRect(HX, 0, HW, VIEW.h);
  ctx.fillStyle = '#e8a13c';
  ctx.fillRect(HX, 0, 3, VIEW.h);

  let y = 16;
  label(ctx, `DAY ${state.day} · ${clockText(state.clock)} ${hourOf(state).toUpperCase()}`, x, y + 16, 17, '#ffd98a');
  label(ctx, `${state.weather.icon} ${state.weather.name}`, HX + HW - 14, y + 16, 16, '#dcebf2', 'right');
  y += 30;
  const spot = spotOf(state);
  label(ctx, `${state.spot + 1}/6  ${spot.name}`, x, y + 20, 22, '#ffffff');
  y += 30;
  label(ctx, `QUEST: ${spot.quest.text}`, x, y + 14, 13.5, '#bcd6e6');
  y += 22;
  const qFrac = Math.min(1, state.questProgress[state.spot] / spot.quest.need);
  bar(ctx, x, y, w, 13, qFrac, '#7fd08c');
  label(ctx, `${Math.min(state.questProgress[state.spot], spot.quest.need)}/${spot.quest.need}`, x + w - 4, y + 11, 12, '#eaf4fa', 'right');
  y += 24;

  // Counted catch, coins and the day's worth — always on screen.
  const stats = [
    ['COINS', `${state.coins}`, '#ffd98a'],
    ['CAUGHT', `${state.caught}`, '#9fe8a8'],
    ['DAY VALUE', `${state.dayValue}`, '#5db9e8'],
  ];
  const sw = (w - 16) / 3;
  stats.forEach(([name, value, color], i) => {
    const sx = x + i * (sw + 8);
    panel(ctx, sx, y, sw, 58, 'rgba(24,48,72,0.9)', 'rgba(160,200,225,0.25)');
    label(ctx, name, sx + sw / 2, y + 19, 11.5, '#9fc0d4', 'center');
    label(ctx, value, sx + sw / 2, y + 47, 25, color, 'center', 900);
  });
  y += 68;

  // Tournament: you against Sera Vane.
  label(ctx, 'TOURNAMENT', x, y + 14, 13, '#9fc0d4');
  label(ctx, state.dayValue >= state.rivalScore ? 'YOU LEAD' : 'SERA LEADS', x + w, y + 14, 13,
    state.dayValue >= state.rivalScore ? '#9fe8a8' : '#ff9a7a', 'right');
  y += 20;
  const top = Math.max(state.dayValue, state.rivalScore, 1);
  label(ctx, 'You', x, y + 13, 14, '#eaf4fa');
  bar(ctx, x + 44, y, w - 104, 15, state.dayValue / top, '#5db9e8');
  label(ctx, `${state.dayValue}`, x + w, y + 13, 15, '#5db9e8', 'right', 900);
  y += 21;
  label(ctx, 'Sera', x, y + 13, 14, '#eaf4fa');
  bar(ctx, x + 44, y, w - 104, 15, state.rivalScore / top, '#ff7a5c');
  label(ctx, `${state.rivalScore}`, x + w, y + 13, 15, '#ff9a7a', 'right', 900);
  y += 24;
  ctx.font = '600 12.5px system-ui, sans-serif';
  let bark = state.bark;
  while (ctx.measureText(bark).width > w && bark.length > 10) bark = bark.slice(0, -2);
  if (bark !== state.bark) bark = `${bark.trim()}…`;
  label(ctx, bark, x, y + 12, 12.5, '#c9d9e4', 'left', 600);
  y += 22;

  // Line tension: the fight's heartbeat, with the line's breaking point.
  const h = state.hooked;
  label(ctx, 'LINE TENSION', x, y + 14, 13, '#9fc0d4');
  label(ctx, h ? `${Math.round(h.tension)} / ${lineOf(state).strength}` : '—', x + w, y + 14, 14, '#ffffff', 'right', 900);
  y += 20;
  bar(ctx, x, y, w, 17, h ? h.tension / lineOf(state).strength : 0,
    h && h.tension > 82 ? '#ff5c48' : h && h.tension > 55 ? '#ffc94d' : '#7fd08c');
  // Green safe-zone ticks.
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fillRect(x + w * 0.18, y - 2, 2, 21);
  ctx.fillRect(x + w * 0.82, y - 2, 2, 21);
  y += 26;
  if (h) {
    label(ctx, `FISH ${Math.round(h.dist)} m out`, x, y + 13, 13.5, '#dcebf2');
    label(ctx, 'FISH STAMINA', x + w, y + 13, 12, '#9fc0d4', 'right');
    y += 18;
    bar(ctx, x, y, w, 12, h.stamina / h.maxStamina, '#c792ea');
    y += 20;
  } else {
    label(ctx, `Best fish ${state.bestKg ? state.bestKg.toFixed(1) + ' kg' : '—'} · escaped ${state.escaped}`, x, y + 13, 13.5, '#dcebf2');
    y += 20;
  }

  // Gear in hand.
  label(ctx, 'TACKLE', x, y + 14, 13, '#9fc0d4');
  y += 20;
  const gearLines = [
    ['Rod', rodOf(state).name], ['Reel', reelOf(state).name],
    ['Line', lineOf(state).name], ['Bait', baitOf(state).name],
  ];
  gearLines.forEach(([k, v], i) => {
    const gx = x + (i % 2) * (w / 2);
    const gy = y + Math.floor(i / 2) * 21;
    label(ctx, k, gx, gy + 13, 12.5, '#9fc0d4');
    label(ctx, v, gx + 36, gy + 13, v.length > 12 ? 10.5 : 13, '#ffffff');
  });
  y += 46;

  // Recent catch log.
  label(ctx, 'CATCH LOG', x, y + 14, 13, '#9fc0d4');
  label(ctx, `${Object.keys(state.collection).length}/24 species`, x + w, y + 14, 12.5, '#9fc0d4', 'right');
  y += 20;
  if (!state.log.length) label(ctx, 'No fish yet — the bay is waiting.', x, y + 15, 13.5, '#c9d9e4', 'left', 600);
  state.log.slice(0, 4).forEach((entry, i) => {
    const ly = y + i * 22;
    ctx.fillStyle = RARITY[entry.rarity].color;
    ctx.beginPath(); ctx.arc(x + 6, ly + 10, 5, 0, Math.PI * 2); ctx.fill();
    label(ctx, entry.name, x + 18, ly + 15, 14, '#ffffff', 'left', 700);
    label(ctx, `${entry.kg.toFixed(1)}kg · ${entry.value}c`, x + w, ly + 15, 13.5, '#ffd98a', 'right', 700);
  });
  y += 94;

  label(ctx, 'STAMINA', x, y + 13, 12.5, '#9fc0d4');
  bar(ctx, x + 76, y, w - 76, 13, state.stamina / 100, '#ffc94d');
  y += 24;
  button(ctx, state, 'ledger', x, y, (w - 10) / 2, 42, 'SHOP + LOG  [S]', { primary: true, size: 15 });
  button(ctx, state, 'spots', x + (w + 10) / 2, y, (w - 10) / 2, 42, 'SPOTS  [M]', { size: 15 });
  y += 52;
  label(ctx, 'Mouse aim · hold/release cast · click hook', x, y + 12, 12.5, '#8aa4ba', 'left', 600);
  label(ctx, 'Hold CLICK/SPACE to reel · release on surge', x, y + 29, 12.5, '#8aa4ba', 'left', 600);
}

function overlayFrame(ctx, title, sub) {
  ctx.fillStyle = 'rgba(5,12,22,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 70, 42, VIEW.w - 140, VIEW.h - 84, 'rgba(13,30,48,0.97)', 'rgba(255,201,77,0.55)');
  label(ctx, title, 104, 96, 34, '#ffd98a', 'left', 900);
  label(ctx, sub, 106, 122, 16, '#bcd6e6', 'left', 600);
}

export function drawLedger(ctx, state) {
  overlayFrame(ctx, 'HARBOR LEDGER — SHOP + LOGBOOK',
    `Coins ${state.coins} · day value ${state.dayValue} · caught ${state.caught} · best ${state.bestKg.toFixed(1)} kg`);
  button(ctx, state, 'close', VIEW.w - 220, 62, 116, 42, 'CLOSE [S]', { size: 15 });

  // Left: tackle shop, one row per gear family with the next upgrade priced.
  let y = 146;
  label(ctx, 'TACKLE SHOP', 104, y, 19, '#ffffff');
  y += 14;
  for (const row of GEAR_ROWS.slice(0, 3)) {
    const level = state.gear[row.key];
    const current = row.items[level];
    const next = row.items[level + 1];
    panel(ctx, 104, y, 520, 76, 'rgba(24,48,72,0.85)', 'rgba(160,200,225,0.25)');
    label(ctx, row.label, 122, y + 26, 13, '#9fc0d4');
    label(ctx, current.name, 122, y + 52, 20, '#ffffff');
    label(ctx, row.stat(current), 122, y + 70, 13, '#9fe8a8', 'left', 600);
    if (next) {
      const afford = state.coins >= next.price;
      label(ctx, `→ ${next.name}`, 322, y + 30, 14.5, '#ffe9bd');
      label(ctx, next.note, 322, y + 50, 12, '#bcd6e6', 'left', 600);
      button(ctx, state, `buy-${row.key}`, 486, y + 16, 122, 44, `BUY ${next.price}c`,
        { primary: afford, disabled: !afford, size: 16 });
    } else {
      label(ctx, 'BEST IN THE BAY', 470, y + 46, 15, '#ffd98a', 'center');
    }
    y += 88;
  }
  // Bait shelf: buy once, swap freely.
  label(ctx, 'BAIT SHELF — click to equip', 104, y + 8, 16, '#ffffff');
  y += 20;
  BAITS.forEach((bait, i) => {
    const by = y + i * 44;
    const owned = state.ownedBait[i];
    const equipped = state.gear.bait === i;
    panel(ctx, 104, by, 520, 38,
      equipped ? 'rgba(90,64,20,0.9)' : 'rgba(24,48,72,0.85)',
      equipped ? '#ffc94d' : 'rgba(160,200,225,0.25)');
    label(ctx, bait.name, 122, by + 25, 16, '#ffffff');
    label(ctx, bait.note, 268, by + 25, 12.5, '#bcd6e6', 'left', 600);
    button(ctx, state, `bait-${i}`, 500, by + 4, 108, 30,
      equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `BUY ${bait.price}c`,
      { primary: !owned && state.coins >= bait.price, disabled: equipped || (!owned && state.coins < bait.price), size: 13.5 });
  });

  // Right: the 24-species logbook.
  const lx = 656;
  label(ctx, `LOGBOOK — ${Object.keys(state.collection).length} / 24 SPECIES`, lx, 146, 19, '#ffffff');
  SPECIES.forEach((species, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = lx + col * 178;
    const cy = 160 + row * 58;
    const got = state.collection[species.id];
    panel(ctx, cx, cy, 168, 50, got ? 'rgba(24,48,72,0.9)' : 'rgba(16,30,46,0.75)',
      got ? RARITY[species.rarity].color : 'rgba(120,150,175,0.3)');
    if (got) {
      drawFish(ctx, cx + 76, cy + 19, 54, 0, species, { wiggle: 1.2 });
      label(ctx, species.name, cx + 84, cy + 43, 11.5, '#ffffff', 'center', 700);
      label(ctx, `×${got.count} · ${got.bestKg.toFixed(1)}kg`, cx + 160, cy + 15, 11, '#ffd98a', 'right', 700);
    } else {
      label(ctx, '? ? ?', cx + 84, cy + 24, 15, '#5e7a92', 'center');
      label(ctx, RARITY[species.rarity].name, cx + 84, cy + 41, 11, RARITY[species.rarity].color, 'center');
    }
  });
  const ly = 160 + 8 * 58 + 8;
  panel(ctx, lx, ly, 524, 44, 'rgba(90,64,20,0.85)', '#ffc94d');
  label(ctx, `TODAY: ${state.dayCaught} fish · ${state.dayValue} coins of fish · Sera ${state.rivalScore}`,
    lx + 262, ly + 29, 16.5, '#ffe9bd', 'center');
}

export function drawSpots(ctx, state) {
  overlayFrame(ctx, 'THE SIX WATERS', 'Finish a spot’s quest to unlock the next. Click a water to travel.');
  button(ctx, state, 'close', VIEW.w - 220, 62, 116, 42, 'CLOSE [M]', { size: 15 });
  SPOTS.forEach((spot, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const cx = 104 + col * 372;
    const cy = 150 + row * 248;
    const locked = i >= state.unlocked;
    const here = i === state.spot;
    const grad = ctx.createLinearGradient(cx, cy, cx, cy + 226);
    grad.addColorStop(0, spot.sky[1]);
    grad.addColorStop(0.55, spot.sky[3]);
    grad.addColorStop(0.56, spot.water[0]);
    grad.addColorStop(1, spot.water[2]);
    ctx.fillStyle = locked ? '#1a2a3e' : grad;
    ctx.beginPath(); ctx.roundRect(cx, cy, 352, 226, 14); ctx.fill();
    ctx.strokeStyle = here ? '#ffc94d' : 'rgba(160,200,225,0.4)';
    ctx.lineWidth = here ? 3.4 : 1.6;
    ctx.beginPath(); ctx.roundRect(cx, cy, 352, 226, 14); ctx.stroke();
    ctx.fillStyle = 'rgba(8,18,32,0.78)';
    ctx.beginPath(); ctx.roundRect(cx, cy + 128, 352, 98, 14); ctx.fill();
    label(ctx, `${i + 1}. ${spot.name}`, cx + 18, cy + 156, 21, locked ? '#7a94ac' : '#ffffff');
    label(ctx, spot.sub, cx + 18, cy + 178, 13.5, '#bcd6e6', 'left', 600);
    label(ctx, locked ? 'LOCKED — finish the previous quest' : `Quest: ${spot.quest.text}`,
      cx + 18, cy + 202, 13.5, locked ? '#7a94ac' : '#9fe8a8', 'left', 700);
    if (!locked) {
      bar(ctx, cx + 18, cy + 210, 316, 9, Math.min(1, state.questProgress[i] / spot.quest.need), '#7fd08c');
    }
    if (here) label(ctx, 'YOU ARE HERE', cx + 334, cy + 156, 13, '#ffd98a', 'right');
    if (!locked && !here) state.buttons.push({ id: `spot-${i}`, x: cx, y: cy, w: 352, h: 226 });
  });
}

export function drawCatchCard(ctx, state) {
  const card = state.card;
  if (!card) return;
  ctx.fillStyle = 'rgba(5,12,22,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const { species, kg, value, unlockedName } = card;
  panel(ctx, 246, 96, 680, 520, 'rgba(13,30,48,0.97)', RARITY[species.rarity].color);
  label(ctx, species.rarity >= 4 ? '★ LEGENDARY CATCH ★' : 'LANDED!', 586, 152, 30,
    RARITY[species.rarity].color, 'center', 900);
  // The fish, big and dripping, over a splash ring.
  ctx.strokeStyle = 'rgba(160,220,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(586, 372, 230, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(586, 372, 150, 22, 0, 0, Math.PI * 2); ctx.stroke();
  drawFish(ctx, 586, 282, 400, -0.10, species, { wiggle: 2.2, glow: species.rarity >= 3 });
  label(ctx, species.name, 586, 452, 40, '#ffffff', 'center', 900);
  label(ctx, `${'★'.repeat(RARITY[species.rarity].stars)} ${RARITY[species.rarity].name}`,
    586, 484, 19, RARITY[species.rarity].color, 'center');
  const stats = [[`${kg.toFixed(1)} kg`, 'WEIGHT'], [`${value} coins`, 'SOLD FOR'],
    [`${state.caught}`, 'TOTAL CAUGHT'], [`${state.dayValue}`, 'DAY VALUE']];
  stats.forEach(([v, k], i) => {
    const sx = 298 + i * 152;
    label(ctx, v, sx + 66, 528, 24, '#ffd98a', 'center', 900);
    label(ctx, k, sx + 66, 550, 12, '#9fc0d4', 'center');
  });
  if (unlockedName) {
    panel(ctx, 366, 562, 440, 40, 'rgba(90,64,20,0.95)', '#ffc94d');
    label(ctx, `NEW WATER UNLOCKED: ${unlockedName}`, 586, 588, 17, '#ffe9bd', 'center');
  }
  button(ctx, state, 'keep', 486, unlockedName ? 622 : 580, 200, 48, 'KEEP FISHING', { primary: true, size: 18 });
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(5,12,22,0.66)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 330, 78, 620, 560, 'rgba(13,30,48,0.97)', 'rgba(255,201,77,0.6)');
  label(ctx, `DAY ${state.day} — THE LANTERNS DIM`, 640, 140, 30, '#ffd98a', 'center', 900);
  label(ctx, state.grade, 640, 268, 118, '#ffc94d', 'center', 900);
  label(ctx, 'DAY GRADE', 640, 296, 15, '#9fc0d4', 'center');
  const rows = [
    ['Fish landed today', `${state.dayCaught}`],
    ['Day value (coins of fish)', `${state.dayValue}`],
    [`${RIVAL.name}, ${RIVAL.title}`, `${state.rivalScore}`],
    ['Coins in pocket', `${state.coins}`],
    ['Species in logbook', `${Object.keys(state.collection).length} / 24`],
    ['Waters unlocked', `${state.unlocked} / 6`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = 336 + i * 36;
    label(ctx, k, 420, ry, 17, '#dcebf2', 'left', 600);
    label(ctx, v, 862, ry, 18, '#ffffff', 'right', 900);
  });
  label(ctx, state.bark, 640, 566, 15.5, '#ffe9bd', 'center', 600);
  button(ctx, state, 'nextday', 520, 584, 240, 50, `START DAY ${state.day + 1}`, { primary: true, size: 18 });
}

export function drawOverlays(ctx, state) {
  if (state.overlay === 'ledger') drawLedger(ctx, state);
  else if (state.overlay === 'spots') drawSpots(ctx, state);
  else if (state.phase === 'card') drawCatchCard(ctx, state);
  else if (state.phase === 'dayend') drawDayEnd(ctx, state);
}
