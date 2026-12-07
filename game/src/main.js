// SLACKWATER — playable loop + deterministic shot mode.
// ?shot=1..4 renders one fixed frame (same state, same frame, every run).
// Without ?shot, the game plays: WASD thrust with drift, 1-4 select a
// leg, ENTER fly the priced leg, SPACE scan, F feed her a lantern,
// C cut a tentacle, R ride the rapids (R restarts after arrival or loss).
import { stateFor, START, LEGS, flyLeg, scan, feed, cut, rapids } from './state.js';
import { world } from './river.js';
import { drawShot, drawShip, W, H } from './render.js';

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W; canvas.height = H;

if (shot >= 1 && shot <= 4) {
  const st = stateFor(shot);
  drawShot(ctx, shot, st);
  status.textContent =
    `SLACKWATER — shot ${shot}: DAY ${st.days}, FUEL ${st.fuel}, LANTERNS ${st.lanterns}, LIGHT ${st.light}%, WORLDS ${st.worlds}/${st.worldsMax}.`;
} else {
  play();
}

function play() {
  const start = world('GOLDENREED');
  const st = { ...START, mode: 'map', live: true, x: start.x, y: start.y, vx: 0, vy: 0, sel: 0,
    log: ['REEDLIGHT IS DARK. THE EBB TOOK IT AT DUSK.', 'FEED THE MOTHER OR CUT HER — SHE REMEMBERS.'] };
  const keys = {};
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'Enter') doFly(st);
    if (e.key === ' ') { e.preventDefault(); doScan(st); }
    if (e.key.toLowerCase() === 'f') doFeed(st);
    if (e.key.toLowerCase() === 'c') doCut(st);
    if (e.key.toLowerCase() === 'r') doRapids(st);
    if (/^[1-4]$/.test(e.key)) st.sel = Number(e.key) - 1;
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const acc = 260;
    if (keys['w'] || keys['arrowup']) st.vy -= acc * dt;
    if (keys['s'] || keys['arrowdown']) st.vy += acc * dt;
    if (keys['a'] || keys['arrowleft']) st.vx -= acc * dt;
    if (keys['d'] || keys['arrowright']) st.vx += acc * dt;
    st.vx *= 0.985; st.vy *= 0.985; // drift: thrust fades, motion lingers
    st.x = Math.max(40, Math.min(W - 40, st.x + st.vx * dt));
    st.y = Math.max(60, Math.min(660, st.y + st.vy * dt));
    // the frame follows the mode: map, scan, rapids, or arrival
    const shotNo = st.mode === 'scan' ? 2 : st.mode === 'rapids' ? 3 : (st.mode === 'arrival' || st.mode === 'lost') ? 4 : 1;
    drawShot(ctx, shotNo, st);
    // staged frames carry their own ship (st.ship); live play draws the
    // ship where the player steered it — never both at once.
    if (!st.ship && st.mode !== 'lost') drawShip(ctx, st.x, st.y, Math.atan2(st.vy, st.vx) || -0.4, 1.15);
    status.textContent = `DAY ${st.days}, FUEL ${st.fuel}, LANTERNS ${st.lanterns}, LIGHT ${st.light}%, WORLDS ${st.worlds}/${st.worldsMax}${st.won ? ' — WON' : ''}${st.lost ? ' — LOST, THE EBB TOOK WICK' : ''}.`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function pushLog(st, lines) {
  st.log.push(...lines);
  if (st.log.length > 6) st.log = st.log.slice(-6);
}

function doFly(st) {
  if (st.mode !== 'map') return;
  const leg = LEGS[st.sel];
  if (!leg) return;
  if (leg.from !== st.at) {
    pushLog(st, [`THAT LEG IS NOT FROM HERE — YOU ARE AT ${st.at}.`]);
    return;
  }
  const { st: next, log, refused } = flyLeg(st);
  Object.assign(st, next);
  pushLog(st, log);
  if (!refused) {
    const dest = world(next.at);
    st.x = dest.x; st.y = dest.y; st.vx = 0; st.vy = 0;
    st.sel = next.leg; // the next leg is selected: ENTER flies on
    if (next.won) pushLog(st, [`WON AT FUEL ${next.fuel}/60 — THE LAST LANTERN BURNS.`]);
  }
}

function doScan(st) {
  if (st.mode !== 'map') return;
  const { st: next, log } = scan(st);
  Object.assign(st, next);
  pushLog(st, log);
  if (next.mode === 'scan') setTimeout(() => { if (st.mode === 'scan') st.mode = 'map'; }, 2000);
}

function doFeed(st) {
  if (st.mode !== 'map') return;
  const { st: next, log } = feed(st);
  Object.assign(st, next);
  pushLog(st, log);
}

function doCut(st) {
  if (st.mode !== 'map') return;
  const { st: next, log } = cut(st);
  Object.assign(st, next);
  pushLog(st, log);
}

function doRapids(st) {
  if (st.mode === 'arrival' || st.mode === 'lost') {
    // R restarts after the run ends
    const start = world('GOLDENREED');
    Object.assign(st, { ...START, mode: 'map', x: start.x, y: start.y, vx: 0, vy: 0, sel: 0,
      log: ['REEDLIGHT IS DARK. THE EBB TOOK IT AT DUSK.', 'FEED THE MOTHER OR CUT HER — SHE REMEMBERS.'] });
    return;
  }
  if (st.mode !== 'map') return;
  const { st: next, log, ok } = rapids(st);
  Object.assign(st, next);
  pushLog(st, log);
  if (ok) {
    st.mode = 'rapids';
    st.x = 940; st.y = 470; st.vx = 0; st.vy = 0;
    setTimeout(() => { if (st.mode === 'rapids') st.mode = 'map'; }, 2500);
  }
}
