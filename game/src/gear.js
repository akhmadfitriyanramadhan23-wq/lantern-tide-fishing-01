// Tackle shop stock. Rods widen the cast sweet-spot, reels pull harder,
// lines hold more tension before they sing and snap, baits bend the species
// odds toward the fish that love them. Coins come from selling the catch.

export const RODS = [
  { name: 'Bamboo Cane', price: 0, sweet: 14, note: 'grandmother’s, still true' },
  { name: 'Willow Wand', price: 120, sweet: 20, note: 'forgiving tip, longer casts' },
  { name: 'Carbon Lark', price: 340, sweet: 27, note: 'feather-light, pin-point' },
  { name: 'Lanternmaster Rod', price: 850, sweet: 36, note: 'casts where you look' },
];

export const REELS = [
  { name: 'Tin Spool', price: 0, pull: 1.0, note: 'it squeaks, it works' },
  { name: 'Brass Herald', price: 140, pull: 1.35, note: 'smooth drag, fast retrieve' },
  { name: 'Tidewinch Pro', price: 420, pull: 1.75, note: 'hauls gorge bass uphill' },
  { name: 'Abyss Winch', price: 980, pull: 2.3, note: 'built for Old Mother' },
];

export const LINES = [
  { name: 'Hemp Line', price: 0, strength: 100, note: 'snaps if you bully it' },
  { name: 'Silk Braid', price: 110, strength: 135, note: 'holds a hard surge' },
  { name: 'Moonwire', price: 380, strength: 175, note: 'sings, never screams' },
  { name: 'Starfall Thread', price: 900, strength: 230, note: 'nearly a promise' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, bite: 1.0, loves: ['perch', 'bluegill', 'dace'], note: 'everybody’s first love' },
  { id: 'shrimp', name: 'Brine Shrimp', price: 60, bite: 1.15, loves: ['snapper', 'carp', 'tiger'], note: 'reef fish cannot resist' },
  { id: 'firefly', name: 'Firefly Jar', price: 150, bite: 1.1, loves: ['eel', 'ghost', 'mudcat'], note: 'a lantern the fish follow' },
  { id: 'goldfly', name: 'Golden Fly', price: 320, bite: 1.25, loves: ['trout', 'koi', 'salmon', 'frost'], note: 'tied by Sera herself' },
  { id: 'starlure', name: 'Starfall Lure', price: 700, bite: 1.4, loves: ['mother', 'abyss', 'phoenix', 'arowana'], note: 'it hums in deep water' },
];

export const GEAR_ROWS = [
  { key: 'rod', label: 'ROD', items: RODS, stat: (g) => `sweet-spot ±${g.sweet}` },
  { key: 'reel', label: 'REEL', items: REELS, stat: (g) => `pull ×${g.pull.toFixed(2)}` },
  { key: 'line', label: 'LINE', items: LINES, stat: (g) => `holds ${g.strength}` },
  { key: 'bait', label: 'BAIT', items: BAITS, stat: (g) => `bite ×${g.bite.toFixed(2)}` },
];
