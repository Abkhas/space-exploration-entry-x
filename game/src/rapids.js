// SLACKWATER — the rapids: the second mode, IN MOTION. The feed
// shortcut is a fast-water channel: on the rapids frame the shortcut
// tentacle runs white, the ship steers down it past drifting
// lantern-wrecks, with the CURRENT gauge big on the frame and the
// severed-tentacle stump going dark behind — the CUT price, shown even
// on the feed path as the road not taken. The rapids rule lives in
// state.js (rapids()); this file draws the bend and states the hazard.
//
// Hazard, honest wart: CURRENT >= +6 in the rapids burns HULL -10. No
// seeded route reaches it (the run tops out at +5) — it is implemented
// and unit-tested, never triggered by the staged path.

import { TENTACLES, RAPIDS_BEND } from './river.js';

const FONT = '"ui-monospace", Menlo, Consolas, monospace';

function text(ctx, s, x, y, size, color, bold, align) {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function strokePath(ctx, segs) {
  ctx.beginPath();
  segs.forEach(([x0, y0, cx1, cy1, cx2, cy2, x1, y1], i) => {
    if (i === 0) ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
  });
  ctx.stroke();
}

// The feed shortcut, running white: the rapids channel. Narrow enough
// to read as a river, not a splat; foam along its edges, wrecks at the
// sides, the ship steering down its middle.
export function drawRapidsBend(ctx, st) {
  const segs = TENTACLES.shortcut;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the channel: gold water, then white water inside it
  ctx.strokeStyle = 'rgba(242,177,131,0.9)';
  ctx.lineWidth = 34;
  strokePath(ctx, segs);
  ctx.strokeStyle = 'rgba(255,251,232,0.95)';
  ctx.lineWidth = 20;
  strokePath(ctx, segs);
  // foam streaks along the channel
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2.5;
  const pts = [[895, 452, 0.5], [920, 466, -0.4], [945, 468, 0.3], [970, 458, -0.6], [995, 448, 0.4]];
  for (const [fx, fy, fa] of pts) {
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 22 * Math.cos(fa), fy + 22 * Math.sin(fa));
    ctx.stroke();
  }
  // drifting lantern-wrecks at the channel's edges, not its middle
  for (const [wx, wy, wa] of [[905, 486, 0.6], [975, 478, -0.4]]) {
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(wa);
    ctx.fillStyle = 'rgba(217,177,120,0.9)';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,26,80,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); ctx.stroke();
    ctx.restore();
  }
  // the severed-tentacle stump: the CUT price, going dark behind
  const s = RAPIDS_BEND.stump;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a);
  const sg = ctx.createLinearGradient(0, 0, 56, 0);
  sg.addColorStop(0, 'rgba(242,177,131,0.7)');
  sg.addColorStop(1, 'rgba(60,50,90,0.6)');
  ctx.strokeStyle = sg; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, 0); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,14,50,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(54, -7); ctx.lineTo(54, 7); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,28,0.9)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 1;
  text(ctx, 'CUT: +9 FUEL — BRANCH LOST', s.x + 20, s.y + 45, 12, '#c9b8f0', true, 'center');
  ctx.restore();
  ctx.restore();
}

// The CURRENT gauge: big on the frame, read live from state. Gold title
// and fill on dark — never dark text on the gold fill.
export function drawCurrentGauge(ctx, st) {
  const x = 820, y = 140, w = 420, h = 72;
  ctx.fillStyle = 'rgba(10,6,32,0.6)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,233,168,0.85)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  text(ctx, `CURRENT +${st.current}`, x + 14, y + 28, 20, '#ffe9a8', true);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x + 14, y + 38, w - 28, 10);
  const fill = Math.min(1, st.current / 8);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#ffd97a'); g.addColorStop(1, '#fff3c4');
  ctx.fillStyle = g;
  ctx.fillRect(x + 14, y + 38, (w - 28) * fill, 10);
  text(ctx, 'RAPIDS BURN HULL AT +6', x + w - 14, y + 66, 11, '#c9b8f0', true, 'right');
}
