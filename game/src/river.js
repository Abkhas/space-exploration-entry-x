// SLACKWATER — the delta: eight lantern-worlds hanging on the
// Tide-Mother's tentacle-rivers, the fork at MILLRACE, and the legs
// with their fuel costs printed on the river branches themselves.
// Pure geometry: positions and bezier paths. render.js draws them.

export const WORLDS = [
  { name: 'GOLDENREED', x: 560, y: 430, r: 20, note: 'START — THE FIRST LANTERN' },
  { name: 'HERON', x: 700, y: 380, r: 18, note: 'SLACKWATER HERE', noteAbove: true },
  { name: 'MILLRACE', x: 860, y: 400, r: 20, note: 'THE FORK — FEED OR CUT' },
  { name: 'FORDLIGHT', x: 1010, y: 440, r: 18, note: 'THE LAST FORD', noteAbove: true },
  { name: 'WICK', x: 1150, y: 540, r: 30, note: 'THE LAST LANTERN', noteAbove: true, noteDx: 20 },
  { name: 'CATTAIL', x: 950, y: 250, r: 16, note: 'EAST BRANCH' },
  { name: 'STILLWATER', x: 1075, y: 300, r: 16, note: 'EAST BRANCH' },
  { name: 'BULLRUSH', x: 1010, y: 610, r: 15, note: 'RIVER MOUTH', noteAbove: true, noteDx: -70 },
  { name: 'REEDLIGHT', x: 440, y: 560, r: 15, note: 'DARK — THE EBB TOOK IT', dark: true },
];

export function world(name) {
  return WORLDS.find((w) => w.name === name);
}

// Tentacle-rivers: cubic beziers the ship sails. Each is [x0,y0, cx1,cy1, cx2,cy2, x1,y1].
// The main stem runs bell -> GOLDENREED -> HERON -> MILLRACE -> FORDLIGHT
// -> WICK -> the river mouth; the east branch splits at MILLRACE.
export const TENTACLES = {
  main: [
    [300, 372, 400, 410, 480, 432, 560, 430],
    [560, 430, 610, 428, 650, 400, 700, 380],
    [700, 380, 760, 362, 800, 388, 860, 400],
    [860, 400, 920, 412, 960, 428, 1010, 440],
    [1010, 440, 1070, 452, 1100, 490, 1150, 540],
    [1150, 540, 1180, 580, 1210, 630, 1240, 672],
  ],
  east: [
    [860, 400, 880, 330, 910, 290, 950, 250],
    [950, 250, 990, 218, 1030, 268, 1075, 300],
  ],
  south: [
    [1010, 440, 1012, 500, 1010, 560, 1010, 610],
  ],
  withered: [ // REEDLIGHT's tentacle: the Ebb took it before the run
    [340, 386, 380, 450, 410, 510, 440, 560],
  ],
  shortcut: [ // the feed shortcut: MILLRACE -> FORDLIGHT, low arc
    [860, 400, 900, 470, 950, 468, 1010, 440],
  ],
};

// The four priced legs, as river segments, for the cost labels printed
// ON the branches. label: where the cost sits; ang: its slope.
export const LEG_LABELS = [
  { leg: 1, x: 642, y: 408, ang: -0.28 },
  { leg: 2, x: 775, y: 360, ang: 0.13 },
  { leg: 3, x: 934, y: 416, ang: 0.22 },
  { leg: 4, x: 1100, y: 508, ang: 0.6 },
];

// The rapids bend: the white-water stretch below MILLRACE, where the
// ship steers in shot 3. A wide diagonal bend with foam and wrecks.
export const RAPIDS_BEND = {
  // the severed-tentacle stump: the road not taken, going dark behind
  stump: { x: 880, y: 495, a: -0.9 },
};
