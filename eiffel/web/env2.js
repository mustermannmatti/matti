// ---------- props for the Eiffel reel ----------
const IRON = '#9a6b4a', HOT = '#e0582f';
// Eiffel Tower at base centre (x, baseY), height h px. o: stretch, lean (px at top), heat 0..1, patchy, face, bg (arch colour)
function eiffelPath(ctx, x, baseY, h, o = {}) {
  const lean = o.lean || 0;
  const wf = u => (.19 * Math.pow(1 - u, 2.2) + .008) * h;
  const X = (u, side) => x + side * wf(u) + lean * u * u;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40 * .92; i ? ctx.lineTo(X(u, -1), baseY - u * h) : ctx.moveTo(X(u, -1), baseY - u * h); }
  ctx.lineTo(x + lean, baseY - h); // spire tip
  for (let i = 40; i >= 0; i--) { const u = i / 40 * .92; ctx.lineTo(X(u, 1), baseY - u * h); }
  ctx.closePath();
  // the arch between the legs
  ctx.moveTo(x - .115 * h, baseY + 2); ctx.quadraticCurveTo(x - .1 * h, baseY - .14 * h, x, baseY - .145 * h); ctx.quadraticCurveTo(x + .1 * h, baseY - .14 * h, x + .115 * h, baseY + 2); ctx.closePath();
  return { X, wf };
}
function drawEiffel(ctx, x, baseY, h0, o = {}) {
  const h = h0 * (o.stretch || 1), lean = o.lean || 0;
  const col = o.heat ? mix(IRON, HOT, clamp(o.heat)) : IRON;
  const lw = Math.max(3, h * .006);
  const { X, wf } = eiffelPath(ctx, x, baseY, h, o);
  ctx.fillStyle = col; ctx.fill('evenodd');
  // lattice
  ctx.save(); eiffelPath(ctx, x, baseY, h, o); ctx.clip('evenodd');
  ctx.strokeStyle = 'rgba(40,20,20,.55)'; ctx.lineWidth = lw * .55;
  for (let i = 0; i < 34; i++) { const u0 = i / 34, u1 = (i + 1) / 34; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X(u0, s), baseY - u0 * h); ctx.lineTo(X(u1, -s * .2), baseY - u1 * h); ctx.stroke(); } }
  ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(x + lean * .5, baseY - h - 10, h * .4, h + 20);
  if (o.patchy) { const R = rng(13); for (let i = 0; i < 14; i++) { const u = R() * .85; ellipse(ctx, X(u, R() * 2 - 1), baseY - u * h, h * .06, h * .05); ctx.fillStyle = R() < .5 ? `rgba(240,80,40,${.55 * o.patchy})` : `rgba(80,140,230,${.5 * o.patchy})`; ctx.fill(); } }
  ctx.restore();
  eiffelPath(ctx, x, baseY, h, o); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  // platforms
  for (const [u, k] of [[.18, 1.25], [.36, 1.35], [.85, 2.4]]) {
    const w = wf(u) * k, cx = x + lean * u * u;
    rrect(ctx, cx - w, baseY - u * h - h * .012, w * 2, h * .024, 4); fillStroke(ctx, mix(col, '#3b2418', .25), lw);
  }
  if (o.face) {
    const u = .5, cx = x + lean * u * u, cy = baseY - u * h, s = h * .05;
    circle(ctx, cx - s * .45, cy, s * .26); fillStroke(ctx, '#fff', lw * .7); circle(ctx, cx + s * .45, cy, s * .26); fillStroke(ctx, '#fff', lw * .7);
    circle(ctx, cx - s * .42, cy + s * .04, s * .11); ctx.fillStyle = INK; ctx.fill(); circle(ctx, cx + s * .48, cy + s * .04, s * .11); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy + s * .45, s * .35, .3, Math.PI - .3); ctx.lineWidth = lw * .9; ctx.strokeStyle = INK; ctx.stroke();
  }
  return { topX: x + lean, topY: baseY - h };
}
function drawParis(ctx, base, t) {
  // simple rooftops skyline
  const R = rng(21); ctx.save();
  for (let i = 0; i < 16; i++) {
    const x = -300 + i * 110, w = 90 + R() * 50, hh = 120 + R() * 140;
    rrect(ctx, x, base - hh, w, hh + 400, 4); fillStroke(ctx, ['#f1e2c8', '#e8d4b4', '#f6ead6'][i % 3], 6);
    path(ctx, [[x - 6, base - hh], [x + w + 6, base - hh], [x + w - 10, base - hh - 40], [x + 10, base - hh - 40]]); fillStroke(ctx, '#6e7d93', 6);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { rrect(ctx, x + 18 + c * (w / 2 - 6), base - hh + 30 + r * 50, 22, 30, 4); fillStroke(ctx, '#8fb9de', 4); }
  }
  ctx.restore();
}
function thermo(ctx, x, y, h, val, top = '', bot = '') {
  ctx.save(); ctx.translate(x, y);
  rrect(ctx, -32, -h, 64, h, 32); fillStroke(ctx, '#fff', 8);
  circle(ctx, 0, 24, 56); const col = mix('#2f63c9', '#e0392f', clamp(val)); fillStroke(ctx, col, 8);
  const lv = lerp(30, h - 30, clamp(val)); rrect(ctx, -16, -lv, 32, lv + 20, 16); ctx.fillStyle = col; ctx.fill();
  for (let i = 1; i < 8; i++) line(ctx, 14, -h + i * h / 8, 32, -h + i * h / 8, 5);
  if (top) text(ctx, top, 0, -h - 60, 60, '#fff', INK, 10);
  if (bot) text(ctx, bot, 0, 140, 60, '#fff', INK, 10);
  ctx.restore();
}
function ironBar(ctx, x, y, len, thick, heat = 0, glow = 0) {
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + len / 2, y, 10, x + len / 2, y, len * .7); g.addColorStop(0, `rgba(255,140,60,${.45 * glow})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(x - len, y - len, len * 3, len * 2); ctx.restore(); }
  rrect(ctx, x, y - thick / 2, len, thick, thick * .25); fillStroke(ctx, mix('#7a7f88', '#ff7a2a', heat), 8);
  ctx.save(); rrect(ctx, x, y - thick / 2, len, thick, thick * .25); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x, y - thick / 2 + 8, len, thick * .2); ctx.fillStyle = 'rgba(20,10,30,.2)'; ctx.fillRect(x, y + thick * .15, len, thick); ctx.restore();
}
function arrowH(ctx, x1, x2, y, col = '#ffd23a', lw = 16) {
  line(ctx, x1, y, x2, y, lw + 10, INK); line(ctx, x1, y, x2, y, lw, col);
  for (const [x, d] of [[x1, -1], [x2, 1]]) { path(ctx, [[x + d * 30, y], [x - d * 12, y - 28], [x - d * 12, y + 28]]); fillStroke(ctx, col, 7); }
}
function arrowV(ctx, x, y1, y2, col = '#ffd23a', lw = 16) {
  line(ctx, x, y1, x, y2, lw + 10, INK); line(ctx, x, y1, x, y2, lw, col);
  const d = y2 < y1 ? -1 : 1; path(ctx, [[x, y2 + d * 30], [x - 28, y2 - d * 12], [x + 28, y2 - d * 12]]); fillStroke(ctx, col, 7);
}
function tag(ctx, x, y, k, str, fill = '#fff', col = INK, size = 64, rot = 0) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(rot);
  ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * 1.1;
  rrect(ctx, -w / 2, -size * .95, w, size * 1.9, size * .45); fillStroke(ctx, fill, 8); text(ctx, str, 0, 4, size, col, INK, 0); ctx.restore();
}
function snowflakes(ctx, t, a = 1, seed = 4) {
  const R = rng(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = '#fff';
  for (let i = 0; i < 80; i++) { const x = (R() * 1300 + Math.sin(t + i) * 30) % 1180 - 50, y = (R() * 2000 + t * (70 + R() * 50)) % 2000 - 40; circle(ctx, x, y, 4 + R() * 6); ctx.fill(); }
  ctx.restore();
}
function magnifier(ctx, x, y, r, inner) {
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.fillStyle = '#eaf6ff'; ctx.fillRect(x - r, y - r, r * 2, r * 2); inner(); ctx.restore();
  circle(ctx, x, y, r); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#3b4a66'; ctx.stroke();
  line(ctx, x + r * .72, y + r * .72, x + r * 1.35, y + r * 1.35, 44, INK); line(ctx, x + r * .74, y + r * .74, x + r * 1.33, y + r * 1.33, 30, '#7a4b2a');
}
