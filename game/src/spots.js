// The six waters of the Lantern Tide campaign, fished in order. Each spot has
// a quest that unlocks the next, its own sky/water palette and scenery flags,
// and the last one holds the named legendary the whole bay whispers about.

export const SPOTS = [
  {
    name: 'Lantern Pier', sub: 'home water · dusk market',
    quest: { text: 'Land 5 fish off the pier', kind: 'catch', need: 5 },
    sky: ['#2c2a5e', '#7a3c6e', '#e87a4a', '#ffc46b'], water: ['#3c4a7a', '#1c2c52', '#0e1a36'],
    hills: '#3a3568', hillFar: '#5a4a7e', sun: '#ffd98a', sunY: 0.86, feature: 'pier', depth: 0.55,
    bark: 'Paper lanterns, warm boards, fish that know your name.',
  },
  {
    name: 'Reedwater Cove', sub: 'lily pads · frog chorus',
    quest: { text: 'Earn 180 coins in one day here', kind: 'value', need: 180 },
    sky: ['#7ab8d8', '#b8dcda', '#f2e8c0', '#fff2cf'], water: ['#4a9a8c', '#2c6e66', '#17453f'],
    hills: '#4a7a5c', hillFar: '#7aa88a', sun: '#fff3c4', sunY: 0.30, feature: 'reeds', depth: 0.45,
    bark: 'Cast between the pads. The pike are watching back.',
  },
  {
    name: 'Mistfall Gorge', sub: 'cold falls · white water',
    quest: { text: 'Land a Rare (★★★) fish or better', kind: 'rarity', need: 2 },
    sky: ['#5a7a9e', '#9ab8c8', '#d8e4e2', '#f2ecd8'], water: ['#3c7a92', '#245a72', '#12384a'],
    hills: '#3c5a68', hillFar: '#6a8a9a', sun: '#f2ecd8', sunY: 0.42, feature: 'falls', depth: 0.7,
    bark: 'Trout rise where the falls kiss the pool. Dawn is honest here.',
  },
  {
    name: 'Moonlit Mangroves', sub: 'black roots · fireflies',
    quest: { text: 'Land 8 fish after dark', kind: 'night', need: 8 },
    sky: ['#0a1030', '#1c2c5e', '#3c4a7a', '#7a8ab8'], water: ['#1c3452', '#10223c', '#081426'],
    hills: '#14243c', hillFar: '#24365a', sun: '#f2f4ff', sunY: 0.24, feature: 'mangrove', depth: 0.6,
    bark: 'Eels write silver ribbons between the roots. Bring a glowing bait.',
  },
  {
    name: 'Ember Reef', sub: 'red rocks · open swell',
    quest: { text: 'Land an Epic (★★★★) fish or better', kind: 'rarity', need: 3 },
    sky: ['#4a2c5e', '#a84a5e', '#e87a4a', '#ffd98a'], water: ['#2c5a7a', '#1a3c5e', '#0c243e'],
    hills: '#5e3448', hillFar: '#8c4a5a', sun: '#ffce7a', sunY: 0.78, feature: 'reef', depth: 0.85,
    bark: 'Marlin run the reef edge at noon. Hold on with both hands.',
  },
  {
    name: 'Starfall Abyss', sub: 'the deep · she is down there',
    quest: { text: 'Land Old Mother of Lanterns', kind: 'mother', need: 1 },
    sky: ['#05081f', '#101c44', '#24366e', '#4a5a96'], water: ['#142c52', '#0a1c3a', '#040e22'],
    hills: '#0c1834', hillFar: '#1a2c54', sun: '#eef2ff', sunY: 0.20, feature: 'abyss', depth: 1.0,
    bark: 'Every lantern on the bay was lit for her. Finish the story.',
  },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '☀', bite: 1.0, note: 'honest water' },
  { id: 'rain', name: 'Rain', icon: '☂', bite: 1.35, note: 'catfish & eels stir' },
  { id: 'fog', name: 'Fog', icon: '☁', bite: 0.85, note: 'rare fish grow bold' },
  { id: 'wind', name: 'Wind', icon: '≋', bite: 0.9, note: 'casts drift, marlin run' },
];

/** The named rival whose tournament score moves while you fish. */
export const RIVAL = {
  name: 'Sera Vane',
  title: 'the Dusk Champion',
  barks: [
    'Sera lands a copper carp. The board ticks up.',
    'Sera Vane is humming. That usually costs you.',
    'A splash two piers over — Sera again.',
    'Sera releases a small one. "Saving room," she says.',
    'The crowd drifts toward Sera’s lantern.',
  ],
};

export function hourName(clock) {
  if (clock < 8.5) return 'dawn';
  if (clock < 16.5) return 'day';
  if (clock < 19.5) return 'dusk';
  return 'night';
}
