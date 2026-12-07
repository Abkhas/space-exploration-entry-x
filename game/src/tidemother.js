// SLACKWATER — the Tide-Mother: her bell, her radiant core, and the
// Ebb that dims her. She is the map, the face, and the decision: her
// tentacles are the rivers, her LIGHT is the HUD, and feeding or cutting
// her changes how bright she burns on the frame.

export const W = 1280, H = 720;

// Her bell: a huge rose-gold dome filling the upper-left third of the
// cover, centred (270, 150). Her core is a BIG glowing disc, 130 px wide
// — a disc, never a dot. Brightness follows st.light: feed her and she
// burns brighter; cut her and she dims.
export function drawTideMother(ctx, st) {
  const cx = 270, cy = 150, r = 250;
  const glow = 0.45 + (st.light / 100) * 0.55; // 72% -> 0.85, 81% -> 0.90, 58% -> 0.77
  ctx.save();
  ctx.globalAlpha = glow;
  // the dome: rose-gold, lit from the core
  const dome = ctx.createRadialGradient(cx, cy + 40, 20, cx, cy, r);
  dome.addColorStop(0, 'rgba(255,214,170,0.95)');
  dome.addColorStop(0.35, 'rgba(242,177,131,0.85)');
  dome.addColorStop(0.7, 'rgba(217,123,108,0.55)');
  dome.addColorStop(1, 'rgba(217,123,108,0)');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // ribs fanning from the crown of the bell, clipped inside the dome
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(255,236,200,0.3)';
  ctx.lineWidth = 2;
  for (let i = -5; i <= 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 12;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
    ctx.lineTo(cx + Math.cos(a) * (r * 0.72), cy + Math.sin(a) * (r * 0.72));
    ctx.stroke();
  }
  // the frill: small scallops along the bell's lower rim only
  ctx.fillStyle = 'rgba(255,214,170,0.35)';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.12 + i * 0.095);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10), 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // the dome's rim: a bright edge so the bell reads as a dome, not a glow
  ctx.strokeStyle = 'rgba(255,243,196,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 2, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
  // the core: a radiant disc, 130 px wide, white-gold at its heart
  const core = ctx.createRadialGradient(cx, cy + 30, 4, cx, cy + 30, 66);
  core.addColorStop(0, '#fffbe8');
  core.addColorStop(0.35, '#ffe9a8');
  core.addColorStop(0.7, 'rgba(242,177,131,0.85)');
  core.addColorStop(1, 'rgba(242,177,131,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy + 30, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffbe8';
  ctx.beginPath();
  ctx.arc(cx, cy + 30, 26, 0, Math.PI * 2);
  ctx.fill();
  // her rim-light: a bright crescent on the bell's edge
  ctx.strokeStyle = 'rgba(255,243,196,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();
  ctx.restore();
}

// THE EBB — her light going out, a dimming front that moves down the
// delta across shots. ebb: 'reedlight' (shot 1, already dark),
// 'cattail' (shot 2, closing on CATTAIL), 'cattail-taken' (shot 3,
// CATTAIL dark), 'mouth' (shot 4, stopped AT the river mouth).
export function drawEbb(ctx, st) {
  const ebb = st.ebb || 'reedlight';
  ctx.save();
  if (ebb === 'reedlight') {
    ebbVeil(ctx, 430, 580, 260);
  } else if (ebb === 'cattail') {
    ebbVeil(ctx, 430, 580, 260);
    // a dark tendril reaching for CATTAIL
    ctx.strokeStyle = 'rgba(8,6,26,0.75)';
    ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(560, 520); ctx.quadraticCurveTo(720, 420, 905, 285); ctx.stroke();
    ctx.strokeStyle = 'rgba(8,6,26,0.5)';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(560, 520); ctx.quadraticCurveTo(720, 420, 905, 285); ctx.stroke();
    text(ctx, 'THE EBB CLOSES ON CATTAIL', 845, 242, 12, '#b9a8e8', true, 'center');
  } else if (ebb === 'cattail-taken') {
    ebbVeil(ctx, 430, 580, 260);
    ebbVeil(ctx, 950, 250, 150);
  } else if (ebb === 'mouth') {
    // stopped AT the river mouth: a dark band along the bottom-right
    // edge, held back by WICK's light
    const g = ctx.createLinearGradient(1000, 560, 1280, 720);
    g.addColorStop(0, 'rgba(8,6,26,0)');
    g.addColorStop(1, 'rgba(8,6,26,0.9)');
    ctx.fillStyle = g;
    ctx.fillRect(980, 540, 300, 180);
    text(ctx, 'THE EBB STOPS AT THE RIVER MOUTH', 1120, 700, 12, '#b9a8e8', true, 'center');
  }
  ctx.restore();
}

function ebbVeil(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, 10, x, y, r);
  g.addColorStop(0, 'rgba(8,6,26,0.88)');
  g.addColorStop(0.7, 'rgba(8,6,26,0.55)');
  g.addColorStop(1, 'rgba(8,6,26,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // no label on the veil: the world's own note names the loss
}

function text(ctx, s, x, y, size, color, bold, align) {
  ctx.font = `${bold ? '700 ' : ''}${size}px "ui-monospace", Menlo, Consolas, monospace`;
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
