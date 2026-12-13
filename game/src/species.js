// The 24 named fish of Lantern Tide. Each species carries its own silhouette,
// colours and pattern so the procedural painter in render-fish.js can draw a
// fish that looks like itself, plus the water, hour and weather it prefers.

export const RARITY = [
  { name: 'Common', color: '#b8c7c2', stars: 1 },
  { name: 'Uncommon', color: '#7fd08c', stars: 2 },
  { name: 'Rare', color: '#5db9e8', stars: 3 },
  { name: 'Epic', color: '#c792ea', stars: 4 },
  { name: 'Legendary', color: '#ffc94d', stars: 5 },
];

// shape: body length vs depth. pattern: plain | stripes | spots | bands | glow
// spots: indexes into SPOTS. hours: dawn | day | dusk | night favourites.
export const SPECIES = [
  { id: 'minnow', name: 'Lantern Minnow', rarity: 0, kg: [0.1, 0.4], value: 6, body: '#c9d6ce', belly: '#f2ecd8', fin: '#e8a13c', pattern: 'plain', shape: [1.0, 0.30], fight: 0.25, spots: [0, 1], hours: ['dawn', 'day', 'dusk'] },
  { id: 'perch', name: 'Amber Perch', rarity: 0, kg: [0.3, 1.1], value: 9, body: '#d99a3d', belly: '#f6dfae', fin: '#a85f22', pattern: 'bands', shape: [1.0, 0.42], fight: 0.4, spots: [0, 1, 2], hours: ['day', 'dusk'] },
  { id: 'dace', name: 'Silver Dace', rarity: 0, kg: [0.2, 0.8], value: 8, body: '#aebfc6', belly: '#eef3f2', fin: '#7d97a3', pattern: 'plain', shape: [1.1, 0.28], fight: 0.35, spots: [0, 2], hours: ['dawn', 'day'] },
  { id: 'mudcat', name: 'Mudwhisker Catfish', rarity: 0, kg: [0.8, 3.2], value: 11, body: '#6d6a58', belly: '#c9c2a4', fin: '#4c4a3c', pattern: 'spots', shape: [1.15, 0.34], fight: 0.55, spots: [1, 3], hours: ['dusk', 'night'] },
  { id: 'bluegill', name: 'Reedwater Bluegill', rarity: 0, kg: [0.2, 0.9], value: 10, body: '#4f7f8c', belly: '#d9c98a', fin: '#2e5a6b', pattern: 'bands', shape: [0.85, 0.52], fight: 0.45, spots: [1], hours: ['day'] },
  { id: 'carp', name: 'Copper Carp', rarity: 1, kg: [1.0, 4.5], value: 14, body: '#b5713a', belly: '#eed3a0', fin: '#8a4f24', pattern: 'spots', shape: [1.05, 0.40], fight: 0.6, spots: [0, 1, 3], hours: ['dawn', 'dusk'] },
  { id: 'trout', name: 'Mistfall Trout', rarity: 1, kg: [0.5, 2.4], value: 18, body: '#7fa08b', belly: '#f0e6cf', fin: '#c96f4a', pattern: 'spots', shape: [1.12, 0.32], fight: 0.7, spots: [2], hours: ['dawn', 'day'] },
  { id: 'pike', name: 'Reed Pike', rarity: 1, kg: [1.2, 5.0], value: 17, body: '#5d7d4a', belly: '#e3e0b8', fin: '#3f5a30', pattern: 'spots', shape: [1.35, 0.26], fight: 0.75, spots: [1, 3], hours: ['day', 'dusk'] },
  { id: 'koi', name: 'Ember Koi', rarity: 2, kg: [1.5, 6.0], value: 34, body: '#e8e2d2', belly: '#fff6e0', fin: '#d94f30', pattern: 'spots', shape: [1.08, 0.38], fight: 0.8, spots: [0, 4], hours: ['dusk'] },
  { id: 'eel', name: 'Moon Ribbon Eel', rarity: 2, kg: [0.6, 2.8], value: 30, body: '#3c4a6b', belly: '#a8b8d8', fin: '#7f9fd0', pattern: 'glow', shape: [1.55, 0.18], fight: 0.85, spots: [3, 5], hours: ['night'] },
  { id: 'bass', name: 'Gorge Bass', rarity: 2, kg: [1.0, 4.8], value: 28, body: '#4a6b4f', belly: '#dfe3c0', fin: '#2f4a34', pattern: 'stripes', shape: [1.02, 0.44], fight: 0.9, spots: [2, 4], hours: ['dawn', 'day'] },
  { id: 'snapper', name: 'Coral Snapper', rarity: 2, kg: [1.0, 5.5], value: 32, body: '#d96a5a', belly: '#f6d9b8', fin: '#a83f30', pattern: 'stripes', shape: [1.0, 0.42], fight: 0.95, spots: [4], hours: ['day', 'dusk'] },
  { id: 'sturgeon', name: 'Old River Sturgeon', rarity: 3, kg: [6, 22], value: 26, body: '#5a6468', belly: '#c8cabb', fin: '#3c4448', pattern: 'bands', shape: [1.3, 0.30], fight: 1.25, spots: [2, 5], hours: ['night', 'dawn'] },
  { id: 'arowana', name: 'Gilded Arowana', rarity: 3, kg: [2, 7], value: 55, body: '#d8a83c', belly: '#f8e8b0', fin: '#b07d1e', pattern: 'stripes', shape: [1.3, 0.26], fight: 1.1, spots: [3, 4], hours: ['dusk', 'night'] },
  { id: 'marlin', name: 'Ember Reef Marlin', rarity: 3, kg: [8, 30], value: 38, body: '#2e5a8c', belly: '#d8e8f2', fin: '#1c3c63', pattern: 'stripes', shape: [1.45, 0.28], fight: 1.45, spots: [4, 5], hours: ['day'] },
  { id: 'ghost', name: 'Ghost Lanternfish', rarity: 3, kg: [0.4, 1.6], value: 80, body: '#9fd8d2', belly: '#eafffa', fin: '#5ab8ae', pattern: 'glow', shape: [0.95, 0.40], fight: 1.0, spots: [5, 3], hours: ['night'] },
  { id: 'squidfish', name: 'Velvet Inkfish', rarity: 2, kg: [0.8, 3.4], value: 36, body: '#6b3c6e', belly: '#c8a8d0', fin: '#47284c', pattern: 'spots', shape: [1.05, 0.36], fight: 1.0, spots: [4, 5], hours: ['night'] },
  { id: 'salmon', name: 'Starfall Salmon', rarity: 2, kg: [2, 8], value: 30, body: '#c97a6a', belly: '#f2e2d2', fin: '#8c4a3c', pattern: 'spots', shape: [1.18, 0.32], fight: 1.05, spots: [2, 5], hours: ['dawn'] },
  { id: 'ray', name: 'Mangrove Moon Ray', rarity: 3, kg: [4, 14], value: 42, body: '#4c5a72', belly: '#d2dbe8', fin: '#323e52', pattern: 'spots', shape: [1.1, 0.20], fight: 1.3, spots: [3, 4], hours: ['night', 'dusk'] },
  { id: 'tiger', name: 'Tiger Barb King', rarity: 1, kg: [0.4, 1.8], value: 22, body: '#e0a83c', belly: '#f8ecc0', fin: '#c94a30', pattern: 'bands', shape: [0.92, 0.48], fight: 0.65, spots: [1, 4], hours: ['day'] },
  { id: 'frost', name: 'Frostfin Char', rarity: 2, kg: [0.8, 3.6], value: 33, body: '#6a9ab8', belly: '#f0e8e0', fin: '#d96a5a', pattern: 'spots', shape: [1.1, 0.34], fight: 0.9, spots: [2], hours: ['dawn', 'night'] },
  { id: 'abyss', name: 'Abyss Angler', rarity: 4, kg: [3, 11], value: 95, body: '#2c2c44', belly: '#6a6a92', fin: '#1a1a2c', pattern: 'glow', shape: [0.95, 0.50], fight: 1.6, spots: [5], hours: ['night'] },
  { id: 'phoenix', name: 'Phoenix Koi', rarity: 4, kg: [4, 13], value: 110, body: '#e86a2c', belly: '#ffe8b0', fin: '#b83a1c', pattern: 'glow', shape: [1.12, 0.40], fight: 1.7, spots: [4, 0], hours: ['dusk'] },
  { id: 'mother', name: 'Old Mother of Lanterns', rarity: 4, kg: [18, 42], value: 60, body: '#f2e8d8', belly: '#fff8e8', fin: '#e8a13c', pattern: 'glow', shape: [1.18, 0.44], fight: 2.1, spots: [5], hours: ['night', 'dusk'] },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

/** Weighted roll: spot, hour, weather, bait and cast accuracy all bend the odds. */
export function rollSpecies(rng, spotIndex, hourName, weather, bait, accuracy) {
  let total = 0;
  const weights = SPECIES.map((s) => {
    let w = [100, 46, 20, 7, 1.6][s.rarity];
    if (s.spots.includes(spotIndex)) w *= 4.2; else w *= 0.12;
    if (s.hours.includes(hourName)) w *= 2.1; else w *= 0.35;
    if (weather === 'rain' && (s.id === 'mudcat' || s.id === 'eel' || s.id === 'carp')) w *= 2.4;
    if (weather === 'fog' && s.rarity >= 3) w *= 1.9;
    if (weather === 'wind' && s.id === 'marlin') w *= 2.0;
    if (bait && bait.loves.includes(s.id)) w *= 1.9;
    if (accuracy === 'PERFECT') w *= 1 + s.rarity * 0.55;
    if (accuracy === 'WILD') w *= s.rarity >= 2 ? 0.4 : 1.3;
    total += w;
    return w;
  });
  let pick = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    pick -= weights[i];
    if (pick <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(rng, species) {
  const [lo, hi] = species.kg;
  const t = Math.pow(rng(), 1.6); // big fish stay rare
  return Math.round((lo + (hi - lo) * t) * 10) / 10;
}

export function fishValue(species, kg) {
  return Math.max(3, Math.round(species.value * kg * (1 + species.rarity * 0.12)) + 4 + species.rarity * 10);
}
