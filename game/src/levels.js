// Twin Reef level data: four reefs, seven hidden differences each.
// A difference names the art element that changes on the right-hand panel
// (its `key`, understood by reef-art.js) and the spot a player must click.

export const SCENE_W = 612;
export const SCENE_H = 500;
export const DIFFS_PER_LEVEL = 7;
export const MAX_MISTAKES = 5;
export const HINTS_PER_LEVEL = 3;

export const LEVELS = [
  {
    id: 1,
    name: 'Shallow Reef',
    sub: 'Warm water, bold differences',
    seconds: 150,
    boatX: 252,
    turtle: { x: 402, y: 318, s: 0.95 },
    features: { arch: false, chest: false, glow: false },
    palette: {
      skyTop: '#8fe3ff', skyBot: '#dff7ff', seaTop: '#25c2d8', seaBot: '#0a7fa8',
      sand: '#f7e3a1', sandDark: '#e3c878', island: '#7ed491', rock: '#8d9bab',
      clown: '#ff8a2a', tang: '#2a6bff', school: '#ffd94d', purple: '#9b5de5',
      coralLeft: '#ff6b9d', coralRight: '#ff6b9d', anemone: '#c77dff',
    },
    diffs: [
      { key: 'flag', x: 269, y: 44, r: 32, label: 'the boat flag changed colour' },
      { key: 'stripes', x: 148, y: 214, r: 46, label: 'the orange fish lost a stripe' },
      { key: 'bubbles', x: 196, y: 178, r: 40, label: 'two bubbles vanished' },
      { key: 'school', x: 338, y: 262, r: 34, label: 'an extra yellow fish joined the school' },
      { key: 'starfish', x: 214, y: 464, r: 32, label: 'the starfish is gone' },
      { key: 'shell', x: 468, y: 468, r: 32, label: 'the shell turned teal' },
      { key: 'coralRight', x: 542, y: 438, r: 48, label: 'the right coral turned orange' },
    ],
  },
  {
    id: 2,
    name: 'Turtle Cove',
    sub: 'The old turtle hides her spots',
    seconds: 145,
    boatX: 452,
    turtle: { x: 298, y: 302, s: 1.3 },
    features: { arch: false, chest: false, glow: false },
    palette: {
      skyTop: '#a8ecff', skyBot: '#eafff2', seaTop: '#1fc8a9', seaBot: '#087a72',
      sand: '#f2df9e', sandDark: '#d9bd6d', island: '#4fbf7a', rock: '#7d9484',
      clown: '#ff7a59', tang: '#00a8e8', school: '#ffe066', purple: '#7b61c9',
      coralLeft: '#ff8fab', coralRight: '#fb8500', anemone: '#ff70a6',
    },
    diffs: [
      { key: 'coconuts', x: 86, y: 72, r: 36, label: 'two coconuts fell from the palm' },
      { key: 'tinyFish', x: 214, y: 152, r: 30, label: 'a tiny fish appeared near the surface' },
      { key: 'jelly', x: 548, y: 198, r: 42, label: 'the jellyfish turned blue' },
      { key: 'spots', x: 298, y: 292, r: 56, label: 'the turtle lost two shell spots' },
      { key: 'seahorse', x: 148, y: 332, r: 34, label: 'the seahorse swam away' },
      { key: 'anemone', x: 300, y: 458, r: 42, label: 'the anemone turned gold' },
      { key: 'pearl', x: 468, y: 468, r: 34, label: 'the shell opened to show a pearl' },
    ],
  },
  {
    id: 3,
    name: 'Sunken Arch',
    sub: 'Ruins, a chest, and quieter tricks',
    seconds: 140,
    boatX: 150,
    turtle: { x: 478, y: 300, s: 0.85 },
    features: { arch: true, chest: true, glow: false },
    palette: {
      skyTop: '#7fd0f2', skyBot: '#d8f3ff', seaTop: '#1593c4', seaBot: '#075a8c',
      sand: '#ecd894', sandDark: '#cdb26a', island: '#63b87e', rock: '#7e8fa3',
      clown: '#ff9e2c', tang: '#4361ee', school: '#ffd60a', purple: '#b5179e',
      coralLeft: '#ff6b9d', coralRight: '#ff9770', anemone: '#4cc9f0',
    },
    diffs: [
      { key: 'flag', x: 167, y: 44, r: 32, label: 'the boat flag changed colour' },
      { key: 'gem', x: 306, y: 162, r: 32, label: 'the arch gem is missing' },
      { key: 'stripes', x: 148, y: 214, r: 46, label: 'the orange fish lost a stripe' },
      { key: 'bubbles', x: 196, y: 178, r: 40, label: 'two bubbles vanished' },
      { key: 'coralLeft', x: 72, y: 438, r: 48, label: 'the left coral turned violet' },
      { key: 'chest', x: 306, y: 450, r: 48, label: 'the treasure chest opened' },
      { key: 'crab', x: 398, y: 470, r: 34, label: 'the crab scuttled off' },
    ],
  },
  {
    id: 4,
    name: 'Deep Garden',
    sub: 'Glowing anemones, subtle changes',
    seconds: 135,
    boatX: 452,
    turtle: { x: 210, y: 330, s: 1.0 },
    features: { arch: false, chest: false, glow: true },
    palette: {
      skyTop: '#6fc7e8', skyBot: '#cdeffd', seaTop: '#0e7fb8', seaBot: '#063a6e',
      sand: '#e8d28e', sandDark: '#bfa55e', island: '#4da873', rock: '#5f7d99',
      clown: '#ff70a6', tang: '#00b4d8', school: '#ffea00', purple: '#9d4edd',
      coralLeft: '#ff8fab', coralRight: '#ff6b9d', anemone: '#80ffdb',
    },
    diffs: [
      { key: 'cloud', x: 332, y: 36, r: 38, label: 'the cloud grew an extra puff' },
      { key: 'sailPatch', x: 468, y: 80, r: 36, label: 'the sail patch changed colour' },
      { key: 'tinyFish', x: 214, y: 152, r: 30, label: 'a tiny fish appeared near the surface' },
      { key: 'fishSpots', x: 512, y: 368, r: 44, label: 'the purple fish lost two spots' },
      { key: 'flower', x: 576, y: 390, r: 32, label: 'the seaweed flower vanished' },
      { key: 'anemone', x: 300, y: 458, r: 42, label: 'the anemone stopped glowing mint' },
      { key: 'coralTips', x: 542, y: 438, r: 48, label: 'the coral tips turned white' },
    ],
  },
];

export function levelByIndex(index) {
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, index))];
}

export function starsForResult(mistakes, hintsUsed, secondsLeft, secondsTotal) {
  let stars = 3;
  if (mistakes >= 2 || hintsUsed >= 2) stars -= 1;
  if (mistakes >= 4 || secondsLeft < secondsTotal * 0.15) stars -= 1;
  return Math.max(1, stars);
}
