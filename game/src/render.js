// SLACKWATER — canvas renderer. One 1280x720 frame per shot, drawn from
// the reconciled state in state.js, so the four screenshots agree.
// Gold-white river-light on deep indigo, green riverbank worlds, a
// rose-gold bell: bright and legible, a place in one frame, not a chart.
// No panel, no table, no ledger anywhere: the 8 systems live in the thin
// top strip, the costs live ON the river branches, the log is bare lines
// on the map, and the pinch is printed on the riverbank.
import { WORLDS, TENTACLES, LEG_LABELS, world } from './river.js';
import { LEGS, legCost, pinchLine } from './state.js';
import { drawTideMother, drawEbb } from './tidemother.js';
import { drawRapidsBend, drawCurrentGauge } from './rapids.js';

export const W = 1280, H = 720;
const FONT = '"ui-monospace", Menlo, Consolas, monospace';
const SERIF = 'Georgia, "Times New Roman", serif';

// Deterministic gold motes: the same river-light every run.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const motes = (() => {
  const rnd = mulberry32(20261207);
  const out = [];
  for (let i = 0; i < 150; i++) out.push({ x: rnd() * W, y: 50 + rnd() * (H - 50), r: rnd() * 1.6 + 0.4, a: 0.2 + rnd() * 0.55 });
  return out;
})();

function text(ctx, s, x, y, size = 13, color = '#ffe9a8', bold = false, align = 'left', font = FONT) {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${font}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function shadowText(ctx, s, x, y, size, color, bold, align, font) {
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,28,0.9)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 1;
  text(ctx, s, x, y, size, color, bold, align, font);
  ctx.restore();
}
function wrapLines(ctx, s, maxW, size) {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); const out = []; let line = '';
  for (const wd of words) {
    const t = line ? line + ' ' + wd : wd;
    if (ctx.measureText(t).width > maxW && line) { out.push(line); line = wd; }
    else line = t;
  }
  if (line) out.push(line);
  return out;
}

function bg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a5e'); g.addColorStop(0.55, '#1a1440'); g.addColorStop(1, '#120b33');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint gold nebula glows, low in the delta
  for (const [x, y, r, c] of [[1000, 600, 320, 'rgba(255,217,122,0.06)'], [300, 500, 280, 'rgba(242,177,131,0.05)'], [700, 120, 260, 'rgba(168,230,161,0.04)']]) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (const m of motes) {
    ctx.globalAlpha = m.a; ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(m.x, m.y, m.r, m.r);
  }
  ctx.globalAlpha = 1;
}

// The thin top strip: all 8 systems, values changing across shots.
function hudStrip(ctx, st) {
  ctx.fillStyle = 'rgba(16,10,48,0.94)'; ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = 'rgba(255,217,122,0.55)'; ctx.fillRect(0, 46, W, 1);
  text(ctx, 'CAPT. INES DUARTE · SV KINGFISHER', 16, 29, 12, '#c9b8f0', true);
  const figs = `FUEL ${st.fuel}/${st.fuelMax} · HULL ${st.hull}% · LANTERNS ${st.lanterns}/${st.lanternsMax} · LIGHT ${st.light}% · DAYS ${st.days} · SITES ${st.sites}/${st.sitesMax} · WORLDS ${st.worlds}/${st.worldsMax} · CURRENT +${st.current}`;
  text(ctx, figs, W - 16, 29, 12, '#ffe9a8', true, 'right');
}

function titleBlock(ctx) {
  const g = ctx.createLinearGradient(700, 60, 1264, 60);
  g.addColorStop(0, '#f2b183'); g.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = g;
  ctx.font = '700 46px ' + SERIF; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('SLACKWATER', 1264, 104);
  text(ctx, "THE TIDE-MOTHER'S DELTA", 1264, 130, 15, '#c9b8f0', true, 'right');
}

// One tentacle-river: a wide gold band, a bright centre, a white thread.
function drawTentacle(ctx, segs, width, alpha, dash) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash([10, 8]);
  ctx.strokeStyle = 'rgba(242,177,131,0.85)';
  ctx.lineWidth = width;
  ctx.beginPath();
  segs.forEach(([x0, y0, cx1, cy1, cx2, cy2, x1, y1], i) => {
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,233,168,0.9)';
  ctx.lineWidth = width * 0.45;
  ctx.beginPath();
  segs.forEach(([x0, y0, cx1, cy1, cx2, cy2, x1, y1], i) => {
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,251,232,0.95)';
  ctx.lineWidth = Math.max(2, width * 0.1);
  ctx.beginPath();
  segs.forEach(([x0, y0, cx1, cy1, cx2, cy2, x1, y1], i) => {
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
  });
  ctx.stroke();
  ctx.restore();
}

// A lantern-world: a green-gold glowing disc with a bright lantern core.
// dark: greyed, crossed, DARK — the Ebb took it, or the CUT killed it.
function drawWorld(ctx, w, opts = {}) {
  const { x, y, r } = w;
  const dark = !!opts.dark;
  ctx.save();
  if (!dark) {
    const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
    halo.addColorStop(0, 'rgba(255,233,168,0.35)');
    halo.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  if (dark) {
    g.addColorStop(0, '#8a8a92'); g.addColorStop(0.5, '#55555e'); g.addColorStop(1, '#23232e');
  } else {
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.2, '#d8f5c8'); g.addColorStop(0.55, '#7ed491'); g.addColorStop(1, '#1a1440');
  }
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dark ? 'rgba(150,150,160,0.6)' : 'rgba(255,233,168,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (dark) {
    ctx.strokeStyle = 'rgba(200,200,210,0.7)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.6); ctx.lineTo(x + r * 0.6, y + r * 0.6);
    ctx.moveTo(x + r * 0.6, y - r * 0.6); ctx.lineTo(x - r * 0.6, y + r * 0.6); ctx.stroke();
  } else {
    // the lantern core: a bright heart inside the green
    ctx.fillStyle = '#fffbe8';
    ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  if (w.name === 'WICK' && !dark) {
    // the last lit lantern: rays + a double ring
    ctx.strokeStyle = 'rgba(255,233,168,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6));
      ctx.lineTo(x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16));
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,233,168,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  if (opts.label !== false) {
    shadowText(ctx, w.name, x, y - r - 9, 13, dark ? '#9a9ab0' : '#ffffff', true, 'center');
    // note: undefined = the world's own note, null = hide it
    const note = opts.note === undefined ? w.note : opts.note;
    if (note) {
      // noteAbove worlds carry the note over the name, clear of the river
      const ny = w.noteAbove ? y - r - 28 : y + r + 17;
      const nx = x + (w.noteDx || 0);
      shadowText(ctx, note, nx, ny, 11, dark ? '#8a8aa0' : '#d8c890', false, 'center');
    }
  }
}

// The fork at MILLRACE: the choice, printed on the branches as keys.
// Live play only — the staged frames carry the pinch line instead, and
// the hints collide with the leg costs on the cover.
function forkHints(ctx, st) {
  if (!st.live) return;
  if (st.fed || st.cut || st.leg > 2) return;
  if (!['GOLDENREED', 'HERON', 'MILLRACE'].includes(st.at)) return;
  shadowText(ctx, '[F] FEED — SHE OPENS THE SHORTCUT', 860, 350, 12, '#ffe9a8', true, 'center');
  shadowText(ctx, '[C] CUT — +9 FUEL, BRANCH LOST', 860, 470, 12, '#c9b8f0', true, 'center');
}

// Leg costs, printed ON the river branches, rotated to the slope.
// A re-priced leg shows the old cost struck through and the new one bright.
function legCosts(ctx, st) {
  for (const lab of LEG_LABELS) {
    const leg = LEGS[lab.leg - 1];
    const cost = legCost(leg, st);
    const repriced = cost !== leg.base;
    ctx.save();
    ctx.translate(lab.x, lab.y);
    ctx.rotate(lab.ang);
    ctx.shadowColor = 'rgba(8,4,28,0.95)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 1;
    if (repriced) {
      const oldS = `L${leg.n} ${leg.base}`;
      const newS = `→ ${cost}`;
      ctx.font = '700 15px ' + FONT; ctx.textAlign = 'center';
      const ow = ctx.measureText(oldS).width;
      const nw = ctx.measureText(newS).width;
      const total = ow + 8 + nw;
      ctx.fillStyle = '#b9a8e8';
      ctx.fillText(oldS, -total / 2 + ow / 2, 0);
      ctx.strokeStyle = 'rgba(255,107,129,0.95)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-total / 2, -4);
      ctx.lineTo(-total / 2 + ow, -4);
      ctx.stroke();
      ctx.fillStyle = '#a8e6a1';
      ctx.fillText(newS, total / 2 - nw / 2, 0);
    } else {
      text(ctx, `L${leg.n} ${cost}`, 0, 0, 15, '#ffe9a8', true, 'center');
    }
    ctx.restore();
  }
}

// SV KINGFISHER: a river-bird silhouette — long beak, swept hull, wake.
export function drawShip(ctx, x, y, angle = -0.4, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  // wake: foam trailing behind
  ctx.strokeStyle = 'rgba(255,251,232,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-20 - i * 8, -4 + i * 4);
    ctx.lineTo(-52 - i * 10, -10 + i * 10);
    ctx.stroke();
  }
  // hull: a sleek bird-boat, gold-white with a rose-gold beak
  const hg = ctx.createLinearGradient(-18, 0, 22, 0);
  hg.addColorStop(0, '#f2b183'); hg.addColorStop(0.5, '#fff3c4'); hg.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.bezierCurveTo(14, -8, -2, -9, -14, -4);
  ctx.bezierCurveTo(-20, -2, -20, 2, -14, 4);
  ctx.bezierCurveTo(-2, 9, 14, 8, 24, 0);
  ctx.closePath(); ctx.fill();
  // a dark edge, so the bird reads on white water as well as dark
  ctx.strokeStyle = 'rgba(26,20,64,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
  // the beak, long and straight ahead
  ctx.fillStyle = '#e8876b';
  ctx.beginPath(); ctx.moveTo(24, -1.5); ctx.lineTo(38, 0); ctx.lineTo(24, 1.5); ctx.closePath(); ctx.fill();
  // swept wing + eye
  ctx.fillStyle = 'rgba(217,123,108,0.85)';
  ctx.beginPath(); ctx.moveTo(-2, -6); ctx.quadraticCurveTo(-12, -16, -20, -12); ctx.quadraticCurveTo(-10, -6, -2, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a1440'; ctx.beginPath(); ctx.arc(14, -2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The log: bare lines on the map, no box, no panel. Last lines that fit.
function logLines(ctx, lines) {
  const shown = lines.slice(-3);
  shown.forEach((ln, i) => shadowText(ctx, '» ' + ln, 16, 640 + i * 22, 12, '#ffe9b0', false, 'left'));
}

// The pinch, printed on the riverbank (bottom-right), as arithmetic.
function pinch(ctx, st) {
  const lines = wrapLines(ctx, pinchLine(st), 660, 13);
  lines.forEach((ln, i) => shadowText(ctx, ln, 1264, 640 + i * 22, 13, '#ffd97a', true, 'right'));
}

function controlsHint(ctx) {
  text(ctx, 'WASD thrust · 1-4 select leg · ENTER fly · SPACE scan · F feed · C cut · R rapids', 640, 710, 11, '#8fb8c4', false, 'center');
}

// ---- the shared delta: bell, rivers, worlds, costs, Ebb ----
function drawDelta(ctx, st, opts = {}) {
  drawTideMother(ctx, st);
  // the withered tentacle first (behind the bright rivers)
  drawTentacle(ctx, TENTACLES.withered, 12, 0.35);
  drawTentacle(ctx, TENTACLES.main, 26, 0.95);
  drawTentacle(ctx, TENTACLES.east, 18, st.cut ? 0.25 : 0.95);
  drawTentacle(ctx, TENTACLES.south, 14, 0.9);
  // the feed shortcut: preview (dashed) on shot 2, solid from shot 3;
  // on the rapids frame the shortcut runs white — drawn here, under the
  // worlds, so FORDLIGHT stays on top of the channel's end
  if (st.shortcut === 'preview') drawTentacle(ctx, TENTACLES.shortcut, 18, 0.7, true);
  if (st.shortcut === 'open' || st.fed) drawTentacle(ctx, TENTACLES.shortcut, 18, 1);
  if (opts.rapidsBend) drawRapidsBend(ctx, st);
  drawEbb(ctx, st);
  // worlds: CATTAIL/STILLWATER dark when the Ebb took them or the CUT did;
  // a dark world names its own loss in its note
  const darkSet = new Set(['REEDLIGHT']);
  if (st.ebb === 'cattail-taken' || st.cut) darkSet.add('CATTAIL');
  if (st.cut) darkSet.add('STILLWATER');
  const darkNote = (w) => {
    if (w.name === 'MILLRACE' && st.mode === 'rapids') return null; // the white channel covers it; the log names the fork
    if (!darkSet.has(w.name)) return undefined;
    if (w.name === 'CATTAIL' && st.cut) return 'DARK FOREVER — CUT';
    if (w.name === 'STILLWATER') return 'DARK FOREVER — CUT';
    if (w.name === 'CATTAIL') return 'DARK — THE EBB TOOK IT';
    return undefined;
  };
  for (const w of WORLDS) {
    if (w.name === 'WICK' && opts.wickLast) continue;
    drawWorld(ctx, w, { dark: darkSet.has(w.name), note: darkNote(w) });
  }
  if (opts.wickLast) drawWorld(ctx, world('WICK'), { dark: false });
  legCosts(ctx, st);
  forkHints(ctx, st);
  if (st.shortcut === 'preview') {
    shadowText(ctx, 'FEED OPENS THIS — L3 7', 935, 500, 12, '#a8e6a1', true, 'center');
  }
}

// ---- the four shots ----
function shotCover(ctx, st) {
  bg(ctx);
  drawDelta(ctx, st);
  titleBlock(ctx);
  if (st.ship) drawShip(ctx, st.ship.x, st.ship.y, st.ship.angle, 1.15);
  logLines(ctx, st.log);
  pinch(ctx, st);
  controlsHint(ctx);
  hudStrip(ctx, st);
}

function shotScan(ctx, st) {
  bg(ctx);
  drawDelta(ctx, st);
  titleBlock(ctx);
  // scan rings on HERON: tight, so they clear the L2 cost on the branch
  const heron = world('HERON');
  ctx.strokeStyle = 'rgba(255,233,168,0.85)'; ctx.lineWidth = 2;
  for (const rr of [46, 64, 82]) { ctx.beginPath(); ctx.arc(heron.x, heron.y, rr, 0, Math.PI * 2); ctx.stroke(); }
  // the slackwater answer: a ribbon, not a panel
  ctx.fillStyle = 'rgba(10,6,32,0.6)';
  ctx.fillRect(540, 150, 400, 64);
  ctx.strokeStyle = 'rgba(255,217,122,0.9)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(540.5, 150.5, 400, 64);
  text(ctx, 'SLACKWATER AT 3 DAYS — CROSSING NOW COSTS HALF', 740, 176, 13, '#ffe9a8', true, 'center');
  text(ctx, 'L2: 9 → 5 · THE RIVER ANSWERS', 740, 200, 12, '#a8e6a1', true, 'center');
  if (st.ship) drawShip(ctx, st.ship.x, st.ship.y, st.ship.angle, 1.15);
  logLines(ctx, st.log);
  pinch(ctx, st);
  controlsHint(ctx);
  hudStrip(ctx, st);
}

function shotRapids(ctx, st) {
  bg(ctx);
  drawDelta(ctx, st, { rapidsBend: true });
  titleBlock(ctx);
  drawCurrentGauge(ctx, st);
  // a dark pool under the bird, so she reads on the white water
  if (st.ship) {
    ctx.fillStyle = 'rgba(10,6,32,0.45)';
    ctx.beginPath(); ctx.ellipse(st.ship.x, st.ship.y + 6, 36, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (st.ship) drawShip(ctx, st.ship.x, st.ship.y, st.ship.angle, 1.5);
  logLines(ctx, st.log);
  pinch(ctx, st);
  controlsHint(ctx);
  hudStrip(ctx, st);
}

function shotArrival(ctx, st) {
  bg(ctx);
  drawDelta(ctx, st, { wickLast: true });
  // her light runs up every tentacle: bright streaks along the main river
  ctx.save();
  ctx.strokeStyle = 'rgba(255,251,232,0.75)'; ctx.lineWidth = 3;
  ctx.setLineDash([14, 22]);
  ctx.beginPath();
  TENTACLES.main.forEach(([x0, y0, cx1, cy1, cx2, cy2, x1, y1], i) => {
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
  });
  ctx.stroke();
  ctx.restore();
  // the arrival banner: top-right, clear of the bell's dome
  const g = ctx.createLinearGradient(700, 60, 1264, 60);
  g.addColorStop(0, '#f2b183'); g.addColorStop(1, '#ffe9a8');
  ctx.fillStyle = g;
  ctx.font = '700 30px ' + SERIF; ctx.textAlign = 'right';
  ctx.fillText('WICK IS LIT — THE LAST LANTERN BURNS', 1264, 100);
  text(ctx, 'PRESS R TO SAIL AGAIN', 1264, 128, 12, '#d8c890', false, 'right');
  if (st.ship) drawShip(ctx, st.ship.x, st.ship.y, st.ship.angle, 1.15);
  logLines(ctx, st.log);
  const end = `FUEL ${st.fuel}/${st.fuelMax} · HULL ${st.hull}% · LANTERNS ${st.lanterns}/${st.lanternsMax} · LIGHT ${st.light}% · DAYS ${st.days} · SITES ${st.sites}/${st.sitesMax} · WORLDS ${st.worlds}/${st.worldsMax}`;
  text(ctx, end, 640, 710, 12, '#ffe9a8', true, 'center');
  hudStrip(ctx, st);
}

export function drawShot(ctx, shot, st) {
  if (shot === 1) shotCover(ctx, st);
  else if (shot === 2) shotScan(ctx, st);
  else if (shot === 3) shotRapids(ctx, st);
  else shotArrival(ctx, st);
}
