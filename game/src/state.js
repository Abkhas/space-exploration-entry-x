// SLACKWATER — pure route state: legs, the FEED-vs-CUT fork, the scan,
// the rapids, and the lose path. No DOM here: dev/state-test.mjs imports
// this file in Node and walks every branch. Every number on every
// screenshot comes from here, so the four frames agree with each other:
// fuel, hull, lanterns, light, days, sites and worlds only ever move in
// the direction the log says they moved. No frame reverts a number.
//
// The pinch: L1 11 + L2 9 + L3 14 + L4 17 = 51 > FUEL 44. The fork is the
// only way through: FEED a lantern and the Mother opens a shortcut
// (L3 14 -> 7); CUT a tentacle for +9 fuel and lose the east branch
// forever. The scan at HERON halves L2 (9 -> 5) at slackwater.

export const START = {
  days: 6, fuel: 44, fuelMax: 60, hull: 96,
  lanterns: 3, lanternsMax: 12, light: 72, sites: 0, sitesMax: 24,
  worlds: 0, worldsMax: 8, current: 3,
  at: 'GOLDENREED', leg: 0, scanned: false, fed: false, cut: false,
  rapidsDone: false, mode: 'map', won: false, lost: false,
};

// The four priced legs down the delta. Costs are printed on the river
// branches themselves; the scan and the feed re-price them on the map.
export const LEGS = [
  { n: 1, from: 'GOLDENREED', to: 'HERON', base: 11, sites: 3 },
  { n: 2, from: 'HERON', to: 'MILLRACE', base: 9, sites: 5 },
  { n: 3, from: 'MILLRACE', to: 'FORDLIGHT', base: 14, sites: 5 },
  { n: 4, from: 'FORDLIGHT', to: 'WICK', base: 17, sites: 4 },
];

export function legCost(leg, st) {
  if (leg.n === 2 && st.scanned) return 5; // slackwater halves L2: 9 -> 5
  if (leg.n === 3 && st.fed) return 7;     // the feed shortcut: 14 -> 7
  return leg.base;
}

// Fuel still needed from here to WICK, at today's prices.
export function routeRemaining(st) {
  return LEGS.slice(st.leg).reduce((sum, leg) => sum + legCost(leg, st), 0);
}

// The pinch line, re-derived for the state it is printed on.
export function pinchLine(st) {
  const rest = routeRemaining(st);
  if (st.won) return 'WICK IS LIT — THE LAST LANTERN BURNS.';
  if (st.leg === 0) return '51 FUEL TO REACH WICK — YOU HAVE 44. FEED HER A LANTERN AND SHE OPENS THE SHORTCUT — OR CUT A TENTACLE FOR 9 FUEL AND LOSE THE BRANCH.';
  if (st.leg === 1) return `${rest} FUEL TO REACH WICK — YOU HAVE ${st.fuel}. SLACKWATER AT HERON HALVES THE NEXT LEG.`;
  if (st.leg === 2 && !st.fed && !st.cut) return `${rest} FUEL TO REACH WICK — YOU HAVE ${st.fuel}. FEED HER A LANTERN AND SHE OPENS THE SHORTCUT — OR CUT A TENTACLE FOR 9 FUEL AND LOSE THE BRANCH.`;
  if (st.leg === 2 && st.fed) return `${rest} FUEL TO REACH WICK — YOU HAVE ${st.fuel}. THE SHORTCUT IS OPEN — SHE RUNS AHEAD OF YOU.`;
  if (st.leg === 2 && st.cut) return `${rest} FUEL TO REACH WICK — YOU HAVE ${st.fuel}. THE EAST BRANCH IS DARK FOREVER — BUT THE TANK IS FULLER.`;
  if (st.leg === 3) return `${rest} FUEL TO REACH WICK — YOU HAVE ${st.fuel}. ONE LEG LEFT — THE LAST LANTERN.`;
  return '';
}

// Fly the next priced leg. Returns { st, log, refused }.
// Refusal is live: at FORDLIGHT with FUEL 10, L4 (17) refuses, and with
// no recovery left past the fork the run is lost — the Ebb takes WICK.
export function flyLeg(st) {
  const leg = LEGS[st.leg];
  if (!leg || st.mode === 'rapids' || st.mode === 'arrival' || st.mode === 'lost' || st.won || st.lost) return { st, log: [], refused: true };
  const cost = legCost(leg, st);
  if (st.fuel < cost) {
    const log = [`NOT ENOUGH FUEL for ${leg.to} (${cost}). FUEL ${st.fuel}.`];
    // Stranded past the fork with no way to gain fuel: the Ebb takes WICK.
    if (leg.to === 'WICK' && !st.fed && !st.cut) {
      log.push('STRANDED AT FORDLIGHT — THE EBB TAKES WICK AT DAY 0.');
      return { st: { ...st, mode: 'lost', lost: true }, log, refused: true };
    }
    return { st, log, refused: true };
  }
  const next = { ...st, fuel: st.fuel - cost, days: st.days - 1, sites: st.sites + leg.sites,
    at: leg.to, leg: st.leg + 1 };
  const log = [`LEG ${leg.from} -> ${leg.to} — FUEL -${cost}. DAY ${next.days}.`];
  // the Ebb advances with the run: closing on CATTAIL at MILLRACE,
  // stopped at the river mouth when WICK lights
  if (leg.to === 'MILLRACE') next.ebb = 'cattail';
  if (leg.to === 'WICK') {
    next.ebb = 'mouth';
    // Her light runs up every tentacle: WICK + GOLDENREED + BULLRUSH +
    // CATTAIL (unless cut) light at once. STILLWATER only if the rapids
    // passed it — the rapids are what make 8/8.
    next.mode = 'arrival'; next.won = true;
    next.worlds = st.worlds + (st.cut ? 3 : 4);
    log.push(st.cut
      ? 'WICK IS LIT — BUT TWO LANTERNS ARE DARK FOREVER.'
      : 'WICK IS LIT — HER LIGHT RUNS UP EVERY TENTACLE.');
    log.push(st.cut
      ? 'WICK LIT AT FUEL 6 — LIGHT 58% — WORLDS 6/8.'
      : 'WICK IS LIT — THE LAST LANTERN BURNS.');
  } else {
    next.worlds = st.worlds + 1;
  }
  return { st: next, log, refused: false };
}

// Scan: at HERON it answers — slackwater at 3 days, crossing now costs
// half, and L2 reprices 9 -> 5 on the map. Anywhere else it finds nothing
// worth the next leg (at GOLDENREED: still water, no answer).
export function scan(st) {
  if (st.mode === 'rapids' || st.mode === 'arrival' || st.mode === 'lost' || st.won || st.lost) return { st, log: [], found: false };
  if (st.at === 'HERON' && !st.scanned) {
    return { st: { ...st, scanned: true, mode: 'scan', ebb: 'cattail' }, // the scan spots the Ebb closing on CATTAIL
      log: ['SCAN AT HERON — SLACKWATER AT 3 DAYS. CROSSING NOW COSTS HALF.', 'L2: 9 -> 5. THE RIVER ANSWERS.'],
      found: true };
  }
  if (st.at === 'GOLDENREED') {
    return { st, log: ['SCAN — NOTHING BUT STILL WATER AT GOLDENREED.'], found: false };
  }
  return { st, log: [`SCAN AT ${st.at} — NO SLACKWATER HERE.`], found: false };
}

// FEED: spend 1 lantern at the MILLRACE fork; the Mother lights a
// shortcut tentacle and L3 reprices 14 -> 7 on the map. Her LIGHT rises.
export function feed(st) {
  if (st.mode === 'rapids' || st.mode === 'arrival' || st.mode === 'lost' || st.won || st.lost) return { st, log: [], ok: false };
  if (st.at !== 'MILLRACE') return { st, log: ['NO FORK HERE — FEED HER AT MILLRACE.'], ok: false };
  if (st.fed || st.cut) return { st, log: ['THE FORK IS ALREADY CHOSEN.'], ok: false };
  if (st.lanterns < 1) return { st, log: ['NO LANTERN TO FEED HER.'], ok: false };
  const next = { ...st, fed: true, lanterns: st.lanterns - 1, light: st.light + 9 };
  return { st: next,
    log: [`FED HER A LANTERN — SHE OPENS THE SHORTCUT. LANTERNS ${st.lanterns} -> ${next.lanterns}.`,
      `L3: 14 -> 7. HER LIGHT RISES — LIGHT ${next.light}%.`],
    ok: true };
}

// CUT: sever a tentacle at the MILLRACE fork; +9 fuel now, but the east
// branch (CATTAIL + STILLWATER) goes dark forever — LIGHT falls, and the
// run caps at 6/8 worlds. No tentacle anywhere else: the cut refuses.
export function cut(st) {
  if (st.mode === 'rapids' || st.mode === 'arrival' || st.mode === 'lost' || st.won || st.lost) return { st, log: [], ok: false };
  if (st.at !== 'MILLRACE') return { st, log: ['NO TENTACLE TO CUT HERE.'], ok: false };
  if (st.fed || st.cut) return { st, log: ['THE FORK IS ALREADY CHOSEN.'], ok: false };
  const next = { ...st, cut: true, fuel: st.fuel + 9, light: st.light - 14 };
  return { st: next,
    log: [`CUT THE TENTACLE — +9 FUEL (FUEL ${st.fuel} -> ${next.fuel}). THE EAST BRANCH IS DARK FOREVER.`,
      `CATTAIL AND STILLWATER WILL NEVER LIGHT AGAIN. LIGHT ${next.light}%.`],
    ok: true };
}

// The rapids, as a pure state step (see rapids.js for the bend itself):
// 0 fuel, HULL -6 (clipped a drifting lantern-wreck), LANTERNS +2 found
// in the rapids, SITES +5, STILLWATER lit (WORLDS +1), CURRENT +3 -> +5.
// Only where the east branch still lives: cut it and the rapids ran dry.
export function rapids(st) {
  if (st.mode === 'rapids' || st.mode === 'arrival' || st.mode === 'lost' || st.won || st.lost) return { st, log: [], ok: false };
  if (st.at !== 'MILLRACE') return { st, log: ['NO RAPIDS HERE — THE BEND RUNS BELOW MILLRACE.'], ok: false };
  if (st.cut) return { st, log: ['THE RAPIDS RAN DRY WHEN THE BRANCH WAS CUT.'], ok: false };
  if (st.rapidsDone) return { st, log: ['THE RAPIDS ARE BEHIND US.'], ok: false };
  const hazard = st.current >= 6; // CURRENT >= +6 in the rapids burns HULL -10
  const next = { ...st, rapidsDone: true, hull: st.hull - 6 - (hazard ? 10 : 0),
    lanterns: st.lanterns + 2, sites: st.sites + 5, worlds: st.worlds + 1, current: st.current + 2,
    ebb: 'cattail-taken' }; // the Ebb takes CATTAIL while the ship rides the rapids
  const log = [
    `RAPIDS — HULL ${st.hull} -> ${next.hull} (-${st.hull - next.hull}, CLIPPED A DRIFTING LANTERN-WRECK).`,
    `LANTERNS ${st.lanterns} -> ${next.lanterns} (+2 FOUND IN THE RAPIDS). STILLWATER LIT — WORLDS ${st.worlds} -> ${next.worlds}.`,
    `CURRENT +${st.current} -> +${next.current}. THE RIVER RUNS FASTER NOW.`,
  ];
  if (hazard) log.push('CURRENT +6 IN THE RAPIDS — THE WATER BURNS HULL -10 MORE.');
  return { st: next, log, ok: true };
}

// Shot states: each is START played forward by the moves its log
// describes. `ebb` places the Ebb front; `catTailDark` dims CATTAIL;
// `shortcut` draws the feed shortcut tentacle (dashed preview on shot 2,
// solid from shot 3); `ship` places SV KINGFISHER.
export function stateFor(shot) {
  if (shot === 1) return { ...START, shot: 1, mode: 'map', ebb: 'reedlight',
    ship: { x: 560, y: 430, angle: -0.15 },
    log: [
      'REEDLIGHT IS DARK. THE EBB TOOK IT AT DUSK.',
      'FEED THE MOTHER OR CUT HER — SHE REMEMBERS.',
    ]};
  if (shot === 2) return { // L1 flown (11): FUEL 44 -> 33, DAYS 6 -> 5
    ...START, shot: 2, mode: 'scan', at: 'HERON', leg: 1, fuel: 33, days: 5,
    sites: 3, worlds: 1, scanned: true, ebb: 'cattail', shortcut: 'preview',
    ship: { x: 700, y: 380, angle: 0.1 },
    log: [
      'SCAN AT HERON — SLACKWATER AT 3 DAYS. CROSSING NOW COSTS HALF.',
      'L2: 9 -> 5. FEED HER A LANTERN AND SHE OPENS THE SHORTCUT.',
    ]};
  if (shot === 3) return { // L2 slackwater (5): FUEL 33 -> 28; FEED: L3 14 -> 7
    ...START, shot: 3, mode: 'rapids', at: 'MILLRACE', leg: 2, fuel: 28, days: 4,
    sites: 13, worlds: 3, hull: 90, lanterns: 4, light: 81, current: 5,
    scanned: true, fed: true, rapidsDone: true, ebb: 'cattail-taken', shortcut: 'open',
    ship: { x: 940, y: 470, angle: 0.5 },
    log: [
      'RAPIDS — HULL 96 -> 90 (-6, CLIPPED A DRIFTING LANTERN-WRECK).',
      'LANTERNS 2 -> 4 (+2 FOUND IN THE RAPIDS). STILLWATER LIT — WORLDS 2 -> 3.',
      'THE EBB TOOK CATTAIL. WICK IS TWO LEGS ON — FUEL 28, L3 7, L4 17.',
    ]};
  // Arrival: L3 shortcut (7): FUEL 28 -> 21; L4 (17): FUEL 21 -> 4.
  // WICK lit, her light runs up every tentacle: WORLDS 4 -> 8.
  return { ...START, shot: 4, mode: 'arrival', at: 'WICK', leg: 4, fuel: 4, days: 2,
    sites: 22, worlds: 8, hull: 90, lanterns: 4, light: 81, current: 5,
    scanned: true, fed: true, rapidsDone: true, won: true, ebb: 'mouth', shortcut: 'open',
    ship: { x: 1150, y: 540, angle: -0.4 },
    log: [
      'WICK IS LIT — THE LAST LANTERN BURNS.',
      'HER LIGHT RUNS UP EVERY TENTACLE — CATTAIL BURNS AGAIN.',
      'FUEL 4/60. THE EBB STOPS AT THE RIVER MOUTH.',
    ]};
}
