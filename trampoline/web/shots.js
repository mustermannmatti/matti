// ---------- shots (seconds of the reference voice take) ----------
const SHOTS = [];
const push = (ctx, lt, dur, z = .05, cx = 540, cy = 860) => { const k = 1 + z * (lt / dur); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); };
const SKIN = '#ffc9a0', SHIRT = '#2f8cff', PANTS = '#3a2f8a', HAIR = '#3b2340';
// flat person, origin at the hips. o: rot (deg), arms 'up'|'down'|'out', legs spread, squash
function person(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) * Math.PI / 180); ctx.scale(s, s * (o.squash || 1));
  glow(ctx, 0, -40, 120, hexA(SHIRT, .5), .45);
  const sp = o.legs || 0;
  for (const d of [-1, 1]) { ctx.save(); ctx.rotate(d * (.12 + sp)); rrect(ctx, -11, -4, 22, 78, 11); ctx.fillStyle = PANTS; ctx.fill(); ellipse(ctx, d * 4, 74, 15, 8); ctx.fillStyle = '#1c1653'; ctx.fill(); ctx.restore(); }
  const arm = o.arms === 'up' ? 2.7 : o.arms === 'out' ? 1.7 : .25;
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 20, -78); ctx.rotate(d * arm + (o.wave || 0) * Math.sin(d)); rrect(ctx, -8, -4, 16, 62, 8); ctx.fillStyle = SHIRT; ctx.fill(); circle(ctx, 0, 60, 9); ctx.fillStyle = SKIN; ctx.fill(); ctx.restore(); }
  rrect(ctx, -26, -92, 52, 96, 22); ctx.fillStyle = SHIRT; ctx.fill();
  ctx.fillStyle = 'rgba(28,22,83,.22)'; rrect(ctx, -26, -92, 22, 96, [22, 0, 0, 22]); ctx.fill();
  circle(ctx, 0, -122, 27); ctx.fillStyle = SKIN; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -126, 28, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = HAIR; ctx.fill();
  circle(ctx, 9, -122, 3.6); ctx.fillStyle = K.ink; ctx.fill(); circle(ctx, -6, -122, 3.6); ctx.fill();
  if (o.mouth === 'o') { circle(ctx, 2, -108, 5); ctx.fill(); } else { ctx.beginPath(); ctx.arc(2, -112, 7, .3, Math.PI - .3); ctx.lineWidth = 3; ctx.strokeStyle = K.ink; ctx.stroke(); }
  ctx.restore();
}
// flat skyscraper, lit from the right. floors from the bottom; hiFloor highlights up to that floor (0..10, fractional ok)
function building(ctx, x, yb, w, h, floors = 10, hiFloor = 0, t = 0) {
  glow(ctx, x + w / 2, yb - h / 2, h * .7, hexA('#5b4bc4', .45), .5, 1.2);
  rrect(ctx, x, yb - h, w, h, 10); ctx.fillStyle = '#4a3fa8'; ctx.fill();
  rrect(ctx, x, yb - h, w * .38, h, [10, 0, 0, 10]); ctx.fillStyle = '#2e2672'; ctx.fill();
  const fh = h / floors, R = rng(9);
  for (let f = 0; f < floors; f++) {
    const fy = yb - (f + 1) * fh;
    const lit = f < hiFloor;
    if (lit) { rrect(ctx, x - 6, fy + 3, w + 12, fh - 6, 6); ctx.fillStyle = hexA(K.yellow, .22 + .2 * clamp(hiFloor - f)); ctx.fill(); }
    for (let c = 0; c < 4; c++) { const on = R() < .55; rrect(ctx, x + 14 + c * (w - 28) / 4 + 4, fy + fh * .25, (w - 28) / 4 - 8, fh * .45, 4); ctx.fillStyle = on ? '#ffd98a' : '#231c5c'; ctx.fill(); }
    line(ctx, x, fy, x + w, fy, 3, 'rgba(20,12,60,.6)');
  }
  rrect(ctx, x - 10, yb - h - 14, w + 20, 18, 6); ctx.fillStyle = '#5c50c8'; ctx.fill();
}
function ground(ctx, y, col = '#2a1d6a') { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, H); line(ctx, -300, y, W + 300, y, 6, '#4a3fa8'); }
// side-view trampoline: mat sags by dip px at centre. w half-width
function tramp(ctx, cx, y, w, dip = 0, matCol = '#1c1653', frameCol = '#8d7dff', legH = 90) {
  for (const d of [-1, 1]) { line(ctx, cx + d * w, y, cx + d * (w - 20), y + legH, 12, frameCol); }
  line(ctx, cx - w, y, cx + w, y, 10, frameCol);
  const ins = w * .16;
  ctx.beginPath(); ctx.moveTo(cx - w + ins, y); ctx.quadraticCurveTo(cx, y + dip * 2, cx + w - ins, y); ctx.lineWidth = 22; ctx.strokeStyle = '#d9d2ff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = matCol; ctx.stroke();
  for (const d of [-1, 1]) { rrect(ctx, cx + d * w - 16, y - 14, 32, 28, 10); ctx.fillStyle = frameCol; ctx.fill(); }
  for (const d of [-1, 1]) { ctx.beginPath(); const x0 = cx + d * w, x1 = cx + d * (w - ins); for (let i = 0; i <= 8; i++) { const xx = lerp(x0, x1, i / 8), yy = y + (i % 2 ? -8 : 8) * (i > 0 && i < 8 ? 1 : 0); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.lineWidth = 4; ctx.strokeStyle = '#d9d2ff'; ctx.stroke(); }
}
// vertical energy bar: frac 0..1 of full height, col fill; cap line at capFrac
function ebar(ctx, x, yb, w, h, frac, col = K.yellow, k = 1) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k;
  rrect(ctx, x - w / 2, yb - h, w, h, 20); ctx.fillStyle = '#1e1660'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#4a3fa8'; ctx.stroke();
  const fh = h * clamp(frac); if (fh > 1) { glow(ctx, x, yb - fh / 2, Math.max(w, fh) * .7, hexA(col, .5), .5, fh / Math.max(w, fh)); rrect(ctx, x - w / 2 + 8, yb - fh + 8 * (fh > 16), w - 16, Math.max(0, fh - 16), 14); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}
function bolt(ctx, x, y, s, col = K.yellow) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); path(ctx, [[6, -30], [-14, 4], [0, 4], [-6, 30], [14, -6], [0, -6]]); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function speedLines(ctx, t, a = 1) { const R = rng(3); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 26; i++) { const x = R() * 1080, sp = 900 + R() * 900, len = 80 + R() * 160, y = ((R() * 2200 - t * sp) % 2200 + 2200) % 2200 - 100; line(ctx, x, y, x, y + len, 4 + R() * 4, hexA('#b9aaff', .5)); } ctx.restore(); }

// A: the question. A person on a rooftop, a trampoline far below
SHOTS.push({ start: 0, end: 3.44, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.44, .04);
  ground(ctx, 1300); building(ctx, 250, 1300, 300, 980, 10, 0, t);
  tramp(ctx, 790, 1215, 120, 0, '#2fd88c', K.green, 85);
  person(ctx, 500, 318, .7, { arms: lt > 1.6 ? 'up' : 'down', mouth: lt > 1.6 ? 'o' : '' });
  const k = sm(.8, 1.9, lt); if (k > 0) { ctx.save(); ctx.setLineDash([10, 14]); ctx.globalAlpha = .8; ctx.beginPath(); ctx.moveTo(520, 260); ctx.quadraticCurveTo(780, 260, 790, lerp(260, 1180, k)); ctx.lineWidth = 5; ctx.strokeStyle = K.yellow; ctx.stroke(); ctx.restore(); }
  pill(ctx, 790, 1110, popK(lt, 1.4), 'Trampoline', K.green, '#0d2a1e', 34);
  const qk = popK(lt, 2.5, .45); if (qk > 0) { glow(ctx, 800, 620, 200, hexA(K.yellow, .6), .5 * qk); ctx.save(); ctx.translate(800, 640); ctx.scale(qk, qk); ctx.font = '700 260px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = K.yellow; ctx.fillText('?', 0, 0); ctx.restore(); }
} });
// B: ten floors, about 30 m
SHOTS.push({ start: 3.44, end: 6.32, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 2.88, .04);
  ground(ctx, 1300);
  const fl = 10 * sm(.2, 1.0, lt);
  building(ctx, 300, 1300, 300, 980, 10, fl, t);
  for (let f = 1; f <= 10; f++) { const k = popK(lt, .2 + (f - 1) * .08, .25); if (k > 0) pill(ctx, 230, 1300 - (f - .5) * 98, k, String(f), K.purple, '#fff', 30, 'c'); }
  const bk = sm(1.5, 1.9, lt); if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; line(ctx, 680, 1300, 680, lerp(1300, 320, bk), 8, K.yellow); line(ctx, 655, 1300, 705, 1300, 8, K.yellow); if (bk > .95) line(ctx, 655, 320, 705, 320, 8, K.yellow); ctx.restore(); }
  pill(ctx, 830, 810, popK(lt, 1.92, .4), '≈ 30 m', K.yellow, K.ink, 60);
  pill(ctx, 830, 920, popK(lt, .35), '10 floors', K.purple, '#fff', 34);
} });
// C: almost 90 km/h at the bottom
SHOTS.push({ start: 6.32, end: 9.92, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, t * 260); speedLines(ctx, t, sm(0, .5, lt));
  person(ctx, 540, 640 + 8 * Math.sin(t * 9), 1.1, { arms: 'up', legs: .15, mouth: 'o', rot: 8 * Math.sin(t * 3) });
  // speedometer
  const v = 87 * sm(.3, 2.0, lt), cx = 540, cy = 1180, r = 190;
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI); ctx.lineWidth = 34; ctx.strokeStyle = '#1e1660'; ctx.stroke();
  const a1 = Math.PI + Math.PI * v / 120; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, a1); ctx.lineWidth = 26; ctx.strokeStyle = v > 60 ? K.pink : K.yellow; ctx.stroke();
  for (let i = 0; i <= 6; i++) { const a = Math.PI + Math.PI * i / 6; line(ctx, cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40), cx + Math.cos(a) * (r - 60), cy + Math.sin(a) * (r - 60), 5, '#b9aaff'); }
  line(ctx, cx, cy, cx + Math.cos(a1) * (r - 30), cy + Math.sin(a1) * (r - 30), 10, '#fff'); circle(ctx, cx, cy, 16); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  ctx.font = '700 64px Poppins'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(Math.round(v) + ' km/h', cx, cy + 80);
  pill(ctx, 540, 330, popK(lt, 1.85, .4), '≈ 90 km/h', K.pink, '#fff', 54);
} });
// D: about 20,000 joules
const BIG_H = 860, BAR_Y = 1240;
SHOTS.push({ start: 9.92, end: 13.04, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.12, .04);
  const f = sm(.3, 1.4, lt);
  ebar(ctx, 540, BAR_Y, 240, BIG_H, f, K.yellow, sm(0, .3, lt));
  bolt(ctx, 540, BAR_Y - BIG_H * f / 2, 2.2 * popK(lt, .6), K.ink);
  pill(ctx, 540, 300, popK(lt, .48, .4), '≈ 20,000 J', K.yellow, K.ink, 60);
  pill(ctx, 820, 1180, popK(lt, 1.9), 'a 30 m fall', K.purple, '#fff', 32);
  person(ctx, 230, 1150 - 30 * Math.sin(t * 3), .6, { arms: 'up', mouth: 'o', rot: -10 });
} });
// E: a backyard bounce of 1 m: about 700 J
SHOTS.push({ start: 13.04, end: 16.64, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.6, .03);
  ebar(ctx, 760, BAR_Y, 180, BIG_H, 1, hexA(K.yellow, .25), 1);
  ebar(ctx, 760, BAR_Y, 180, BIG_H, 1, K.yellow, 0);
  const sk = sm(2.3, 2.8, lt); ebar(ctx, 760, BAR_Y, 180, BIG_H, 0, K.green, 1); if (sk > 0) { rrect(ctx, 760 - 82, BAR_Y - 8 - BIG_H * .034 * sk, 164, BIG_H * .034 * sk, 8); ctx.fillStyle = K.green; ctx.fill(); }
  pill(ctx, 760, 330, 1, '20,000 J', K.yellow, K.ink, 40);
  // backyard trampoline with a bouncing jumper (1 m ≈ 200 px here)
  const ph = (lt * 1.25) % 1, h = 4 * ph * (1 - ph), dip = h < .08 ? 22 * (1 - h / .08) : 0;
  tramp(ctx, 290, 1190, 170, dip, '#2fd88c', K.green, 70);
  person(ctx, 290, 1150 - 200 * h + dip, .75, { arms: h > .3 ? 'up' : 'out', legs: .05 });
  const bk = popK(lt, .6); if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; ctx.setLineDash([8, 10]); line(ctx, 120, 1190, 120, 990, 5, K.green); ctx.restore(); pill(ctx, 120, 940, bk, '1 m', K.green, '#0d2a1e', 32); }
  pill(ctx, 290, 520, popK(lt, .5), 'Backyard bounce', K.green, '#0d2a1e', 36);
  pill(ctx, 760, BAR_Y + 70, popK(lt, 2.72, .4), '≈ 700 J', K.green, '#0d2a1e', 44);
} });
// F: thirty times more
SHOTS.push({ start: 16.64, end: 19.04, tr: 'cut', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 2.4, .04);
  ebar(ctx, 540, BAR_Y, 300, BIG_H, 0, K.yellow, 1);
  const cols = 3, rows = 10, bw = (300 - 28) / cols, bh = (BIG_H - 20) / rows;
  for (let i = 0; i < 30; i++) { const r = Math.floor(i / cols), c = i % cols, t0 = .15 + i * .042, k = clamp((lt - t0) / .22); if (k <= 0) continue;
    const yy = BAR_Y - 10 - (r + 1) * bh - 180 * (1 - backOut(k));
    ctx.save(); ctx.globalAlpha = clamp(k * 3); rrect(ctx, 540 - 150 + 14 + c * bw + 3, yy + 3, bw - 6, bh - 6, 8); ctx.fillStyle = i % 2 ? K.green : '#2fd88c'; ctx.fill(); ctx.restore(); }
  pill(ctx, 540, 300, popK(lt, 1.28, .4), '× 30', K.pink, '#fff', 72);
  pill(ctx, 870, 1180, popK(lt, .3), 'each = 700 J', K.green, '#0d2a1e', 30);
} });
// G: even an Olympic trampoline is built for only a quarter of that
SHOTS.push({ start: 19.04, end: 24.88, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 5.84, .03);
  // left: Olympic trampoline and a gymnast at 8 m (scaled)
  const ph = ((lt * .55) % 1), h = 4 * ph * (1 - ph), dip = h < .06 ? 40 * (1 - h / .06) : 0;
  tramp(ctx, 290, 1190, 200, dip, '#5ec8ff', K.blue, 85);
  person(ctx, 290, 1150 - 620 * h + dip, .55, { arms: 'up', legs: .02, rot: h > .6 ? (ph - .5) * 720 * .4 : 0 });
  const k8 = popK(lt, 2.7); if (k8 > 0) { ctx.save(); ctx.globalAlpha = k8; ctx.setLineDash([8, 10]); line(ctx, 80, 1190, 80, 530, 5, K.blue); ctx.restore(); pill(ctx, 80, 480, k8, '8 m', K.blue, '#fff', 36); }
  pill(ctx, 300, 1300, popK(lt, .6), 'Olympic trampoline', K.blue, '#fff', 34);
  // right: the fall's bar vs what the Olympic bed is built for (8/30)
  ebar(ctx, 800, BAR_Y, 180, BIG_H, 1, K.yellow, 1);
  const q = sm(3.0, 3.6, lt), cap = BAR_Y - BIG_H * (8 / 30) * q;
  if (q > 0) { rrect(ctx, 800 - 82, cap, 164, BAR_Y - 8 - cap, 10); ctx.fillStyle = K.blue; ctx.fill(); line(ctx, 690, cap, 910, cap, 6, '#fff'); }
  pill(ctx, 800, 330, 1, '20,000 J', K.yellow, K.ink, 40);
  pill(ctx, 800, cap - 50, popK(lt, 5.04, .4), '¼', '#fff', K.ink, 60);
  const ok = sm(5.2, 5.6, lt); if (ok > 0) pill(ctx, 800, BAR_Y - BIG_H * .62, ok, 'too much', K.pink, '#fff', 36);
} });
// H: about 1 m to stop you: around 30 times your body weight
SHOTS.push({ start: 24.88, end: 30.16, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 5.28, .04);
  ground(ctx, 1240);
  const land = sm(.0, .9, lt), dip = 110 * sm(.75, 1.2, lt);
  tramp(ctx, 540, 1000, 330, dip, '#5ec8ff', K.blue, 240);
  person(ctx, 540, lerp(-200, 933, land * land) + dip, .9, { arms: 'up', mouth: 'o', squash: 1 - .2 * sm(.9, 1.2, lt) });
  const bk = popK(lt, .72); if (bk > 0) { ctx.save(); ctx.globalAlpha = bk; line(ctx, 920, 1000, 920, 1240, 8, K.yellow); line(ctx, 895, 1000, 945, 1000, 8, K.yellow); line(ctx, 895, 1240, 945, 1240, 8, K.yellow); ctx.restore(); pill(ctx, 920, 1120, bk, '≈ 1 m', K.yellow, K.ink, 40, 'c'); }
  // thirty weights stacking above: the push you'd feel
  for (let i = 0; i < 30; i++) { const t0 = 3.0 + i * .035, k = clamp((lt - t0) / .2); if (k <= 0) continue; const r = Math.floor(i / 10), c = i % 10;
    ctx.save(); ctx.globalAlpha = clamp(k * 3); const x = 300 + c * 54, y = 470 + r * 70 - 60 * (1 - backOut(k)); rrect(ctx, x - 22, y - 26, 44, 52, 10); ctx.fillStyle = K.pink; ctx.fill(); circle(ctx, x, y - 30, 12); ctx.lineWidth = 6; ctx.strokeStyle = K.pink; ctx.stroke(); ctx.restore(); }
  pill(ctx, 540, 330, popK(lt, 3.6, .4), '≈ 30 × body weight', K.pink, '#fff', 46);
} });
// I: a trampoline stores energy and throws it back
SHOTS.push({ start: 30.16, end: 34.88, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 4.72, .04);
  const comp = lt < 3.0 ? sm(1.9, 2.9, lt) : 1 - backOut(clamp((lt - 3.7) / .4));
  const top = 640 + 300 * comp, bot = 1180, cx = 540;
  // the coil spring
  ctx.beginPath(); const n = 9; for (let i = 0; i <= n * 2; i++) { const y = lerp(top + 30, bot - 30, i / (n * 2)), x = cx + (i % 2 ? 120 : -120) * (i === 0 || i === n * 2 ? 0 : 1); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.lineWidth = 18; ctx.strokeStyle = '#d9d2ff'; ctx.lineJoin = 'round'; ctx.stroke();
  glow(ctx, cx, (top + bot) / 2, 260, hexA(K.yellow, .45), .7 * comp);
  rrect(ctx, cx - 170, top - 20, 340, 40, 14); ctx.fillStyle = K.blue; ctx.fill(); rrect(ctx, cx - 170, bot - 20, 340, 40, 14); ctx.fillStyle = '#4a3fa8'; ctx.fill();
  if (comp > .5) bolt(ctx, cx, (top + bot) / 2, 1.6 * comp, K.yellow);
  pill(ctx, 540, 360, popK(lt, 1.44, .4), 'Doesn’t absorb', K.pink, '#fff', 46);
  const sk = popK(lt, 2.96); if (sk > 0) { arrowDown(ctx, 860, 700, 900, sk, K.yellow); pill(ctx, 860, 960, sk, 'Stores it', K.yellow, K.ink, 36); }
  const tk = popK(lt, 3.68); if (tk > 0) { arrowDown(ctx, 220, 900, 700, tk, K.green); pill(ctx, 220, 960, tk, 'Throws it back', K.green, '#0d2a1e', 34); }
} });
function arrowDown(ctx, x, y0, y1, k, col) { ctx.save(); ctx.globalAlpha = k; const y = lerp(y0, y1, k), d = Math.sign(y1 - y0); line(ctx, x, y0, x, y - d * 20, 14, col); path(ctx, [[x, y + d * 20], [x - 28, y - d * 22], [x + 28, y - d * 22]]); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
// J: even if it held, it would fling you back into the air
SHOTS.push({ start: 34.88, end: 38.16, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, -lt * 40);
  ground(ctx, 1300);
  const launch = sm(.9, 2.4, lt), dip = lt < 1.0 ? 120 * sm(.1, .8, lt) : 120 * (1 - sm(1.0, 1.15, lt));
  tramp(ctx, 540, 1150, 300, dip, '#5ec8ff', K.blue, 150);
  const y = lt < 1.0 ? 1083 + dip : lerp(1083, 260, easeOut(launch));
  if (lt > 1.0) { for (let i = 1; i < 4; i++) { ctx.save(); ctx.globalAlpha = .35 / i; person(ctx, 540, y + i * 110 * (1 - easeOut(launch)) + i * 30, .8, { arms: 'up' }); ctx.restore(); } }
  person(ctx, 540, y, .8, { arms: 'up', mouth: 'o', rot: lt > 1.4 ? (lt - 1.4) * 140 : 0 });
  pill(ctx, 800, 520, popK(lt, 1.52, .4), 'Boing!', K.yellow, K.ink, 56, 'c');
} });
// K: stunt airbags let the air out and soak up the energy
SHOTS.push({ start: 38.16, end: 43.18, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 5.02, .03);
  ground(ctx, 1240);
  const fall = sm(.2, 1.4, lt), sink = sm(1.35, 2.2, lt);
  // the bag: rounded block that dents where the person lands
  const bx = 220, bw = 640, by = 960, bh = 280, dent = 120 * sink;
  glow(ctx, 540, 1100, 420, hexA(K.pink, .45), .5, .4);
  ctx.beginPath(); ctx.moveTo(bx + 30, 1240); ctx.lineTo(bx, by + 40); ctx.quadraticCurveTo(bx, by, bx + 50, by); ctx.lineTo(540 - 150, by); ctx.quadraticCurveTo(540, by + dent * 2, 540 + 150, by); ctx.lineTo(bx + bw - 50, by); ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + 40); ctx.lineTo(bx + bw - 30, 1240); ctx.closePath();
  ctx.fillStyle = '#ff6f6f'; ctx.fill();
  for (let i = 1; i < 4; i++) line(ctx, bx + 20, by + i * 70, bx + bw - 20, by + i * 70, 6, 'rgba(255,255,255,.25)');
  // vents puff air out
  const vent = sm(1.6, 2.2, lt) * (1 - sm(3.8, 4.6, lt));
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const p = ((lt * 1.6 + i / 5) % 1); ctx.save(); ctx.globalAlpha = vent * (1 - p) * .8; circle(ctx, 540 + d * (330 + p * 160), 1120 - p * 60, 18 + p * 30); ctx.fillStyle = '#e9e4ff'; ctx.fill(); ctx.restore(); }
  person(ctx, 540, lerp(-150, by + 20, fall * fall) + dent * 1.6, .85, { arms: fall < 1 ? 'up' : 'out', mouth: fall < 1 ? 'o' : '', squash: 1 - .12 * sink });
  pill(ctx, 540, 1320, popK(lt, 1.0), 'Stunt airbag', K.pink, '#fff', 40);
  pill(ctx, 200, 860, popK(lt, 3.3), 'Air out', '#e9e4ff', K.ink, 34);
  pill(ctx, 880, 860, popK(lt, 4.1), 'Energy gone', K.green, '#0d2a1e', 34);
  hero(ctx, 540, 300, popK(lt, 2.0, .4), 'Airbag, not trampoline');
} });
