// ---------- shots (seconds of the reference voice take) ----------
const SHOTS = [];
const push = (ctx, lt, dur, z = .05, cx = 540, cy = 860) => { const k = 1 + z * (lt / dur); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); };
const flipAt = (lt, a, b) => sm(a, b, lt);

// A: hook. A cat drops in upside down, twists and lands: "feet first"
SHOTS.push({ start: 0, end: 3.92, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, -lt * 12); push(ctx, lt, 3.92, .04);
  const y = kf(lt, [[0, 260], [2.75, 1060, t => t * t]]);
  const land = lt > 2.75 ? backOut(clamp((lt - 2.75) / .3)) : 0;
  dashedV(ctx, 540, 300, 1180, K.purple, .35 * clamp(lt * 3));
  floorLine(ctx, 1180, sm(.3, .8, lt), K.green, 560);
  if (lt > 2.75) glow(ctx, 540, 1180, 260, hexA(K.green, .6), .5 * (1 - clamp((lt - 2.75) / .8)), .25);
  const fF = flipAt(lt, 1.1, 1.8), fR = flipAt(lt, 1.6, 2.3);
  drawCat(ctx, 540, y - 6 * Math.sin(land * Math.PI), .95 * (1 + .04 * Math.sin(land * Math.PI)), { front: fF, rear: fR, head: flipAt(lt, .9, 1.5), fl: lerp(-12, -25, fR), rl: lerp(14, 12, fR), tail: lerp(-20, 50, fR), bend: 12 * Math.sin(Math.PI * clamp((lt - 1) / 1.4)) });
  hero(ctx, 540, 520, popK(lt, 3.0, .4), 'Feet first');
} });
// B: the puzzle: upside down in mid-air, nothing to push against
SHOTS.push({ start: 3.92, end: 7.76, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.84, .06);
  const bob = 10 * Math.sin(t * 2);
  // paws try to push: little dashed arrows that find nothing
  const paws = [[380, 620], [700, 600], [360, 1010], [720, 1030]];
  paws.forEach(([px, py], i) => { const k = popK(lt, 1.5 + i * .18, .3); if (k <= 0) return; ctx.save(); ctx.globalAlpha = .8; ctx.setLineDash([8, 12]); line(ctx, 540 + (px - 540) * .45, 830 + (py - 830) * .45, lerp(540, px, k), lerp(830, py, k), 5, K.purple); ctx.restore();
    ctx.save(); ctx.globalAlpha = k; circle(ctx, px, py, 26); ctx.lineWidth = 5; ctx.strokeStyle = K.purple; ctx.setLineDash([6, 8]); ctx.stroke(); ctx.restore(); });
  drawCat(ctx, 540, 830 + bob, 1.25, { front: 0, rear: 0, fl: -12 + 18 * Math.sin(t * 9), rl: 14 + 14 * Math.sin(t * 8 + 1), tail: -20 + 15 * Math.sin(t * 3), headTilt: 5 * Math.sin(t * 4) });
  pill(ctx, 540, 380, popK(lt, .25), 'A physics puzzle', K.purple, '#fff', 40);
  pill(ctx, 540, 1240, popK(lt, 1.6), 'Nothing to push against', K.pink, '#fff', 38);
} });
// C: so how does it flip? A big glowing question mark over a small spinning cat
SHOTS.push({ start: 7.76, end: 9.2, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 1.44, .08);
  const k = popK(lt, .15, .45);
  glow(ctx, 540, 640, 300, hexA(K.yellow, .6), .55 * k);
  ctx.save(); ctx.translate(540, 660); ctx.scale(k, k); ctx.rotate(-.08 + .04 * Math.sin(t * 3)); ctx.font = '700 380px Poppins'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = K.yellow; ctx.fillText('?', 0, 0); ctx.restore();
  drawCat(ctx, 540, 1080 + 8 * Math.sin(t * 2.4), .8, { front: 0, rear: 0, fl: -12, rl: 14, tail: -20, tilt: 6 * Math.sin(t * 2) });
} });
// D: the inner ear senses which way is down
SHOTS.push({ start: 9.2, end: 11.92, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 2.72, .05);
  // big head, upside down at first, turning upright as the ear "finds" down
  const up = sm(1.9, 2.5, lt);
  ctx.save(); ctx.translate(380, 760); ctx.scale(4.2, 4.2 * flipY(up)); glow(ctx, 0, 0, 80, hexA('#ff9a3c', .5), .6); catHead(ctx, CC, {}); ctx.restore();
  // ear marker
  const ex = 380 + 10 * 4.2, ey = 760 + (-14) * 4.2 * flipY(up);
  const k1 = popK(lt, .5, .35);
  if (k1 > 0) { ctx.save(); ctx.globalAlpha = k1; circle(ctx, ex, ey, 26 + 6 * Math.sin(t * 6)); ctx.lineWidth = 7; ctx.strokeStyle = K.green; ctx.stroke(); ctx.setLineDash([6, 10]); line(ctx, ex + 24, ey, 690, 560, 4, K.green); ctx.restore(); }
  // inset: three loops of the balance organ, with fluid sloshing
  const k2 = popK(lt, .75, .4);
  if (k2 > 0) {
    ctx.save(); ctx.translate(780, 520); ctx.scale(k2, k2);
    circle(ctx, 0, 0, 165); ctx.fillStyle = '#1e1660'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = K.green; ctx.stroke();
    const loops = [[0, -40, 70, 40, 0, K.green], [-40, 20, 40, 70, .4, K.purple], [40, 25, 65, 38, -.7, K.pink]];
    for (const [lx, ly, rx, ry, rot, col] of loops) { ellipse(ctx, lx, ly, rx, ry, rot); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke(); }
    const slosh = Math.sin(lt * 5) * (1 - sm(1.8, 2.4, lt));
    circle(ctx, 0 + 30 * slosh, 50, 16); ctx.fillStyle = K.yellow; ctx.fill();
    ctx.restore();
  }
  pill(ctx, 780, 740, popK(lt, 1.0), 'Inner ear', K.green, '#0d2a1e', 38);
  // the "down" arrow
  const k3 = popK(lt, 2.2, .35);
  if (k3 > 0) { ctx.save(); ctx.globalAlpha = k3; glow(ctx, 780, 1060, 160, hexA(K.yellow, .6), .6); line(ctx, 780, 900, 780, 1080 * k3 + 900 * (1 - k3), 16, K.yellow); path(ctx, [[780, 1130], [745, 1075], [815, 1075]]); ctx.fillStyle = K.yellow; ctx.fill(); ctx.restore();
    pill(ctx, 780, 1200, k3, 'This way is down', K.yellow, K.ink, 36); }
} });
// E: it bends in the middle: front and back halves can turn on their own
SHOTS.push({ start: 11.92, end: 15.84, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.92, .05);
  const bend = 18 * sm(.25, .8, lt);
  const hiF = sm(1.6, 1.9, lt), hiR = sm(2.2, 2.5, lt);
  const wob = sm(3.0, 3.3, lt) * Math.sin((lt - 3) * 7) * .12;
  drawCat(ctx, 540, 820, 1.55, { front: .02 + Math.max(0, wob), rear: .02 + Math.max(0, -wob), fl: -12, rl: 14, tail: -20, bend, hiF, hiR });
  // hinge
  const kh = popK(lt, .3, .35); if (kh > 0) { glow(ctx, 540, 820, 90, hexA(K.yellow, .8), .8 * kh); circle(ctx, 540, 820, 14 * kh); ctx.fillStyle = K.yellow; ctx.fill(); }
  pill(ctx, 540, 1080, popK(lt, .5), 'Bends in the middle', K.yellow, K.ink, 36);
  pill(ctx, 340, 560, popK(lt, 1.68), 'Front half', K.blue, '#fff', 38);
  pill(ctx, 760, 560, popK(lt, 2.24), 'Back half', K.pink, '#fff', 38);
} });
// F: front legs tucked, the front half spins around
SHOTS.push({ start: 15.84, end: 19.36, tr: 'cut', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.52, .05);
  const tuck = sm(.3, .9, lt), spin = sm(1.85, 3.0, lt);
  drawCat(ctx, 540, 820, 1.55, { front: spin, head: sm(1.75, 2.8, lt), rear: 0, fl: -12 + 70 * tuck, flLen: 60 - 22 * tuck, rl: 14, tail: -20 + 20 * spin, bend: 18, hiF: 1 - sm(3, 3.4, lt) * .5 });
  spinArrow(ctx, 470, 820, 120, K.blue, sm(1.7, 2.6, lt), 1);
  pill(ctx, 300, 520, popK(lt, .6), 'Front legs tucked', K.blue, '#fff', 36);
  pill(ctx, 540, 1110, popK(lt, 1.9), 'Front half turns', K.purple, '#fff', 38);
} });
// G: back legs tucked, the back half follows
SHOTS.push({ start: 19.36, end: 22.4, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.04, .05);
  const tuck = sm(.25, .9, lt), spin = sm(1.5, 2.5, lt), reach = sm(.4, 1.2, lt);
  drawCat(ctx, 540, 820, 1.55, { front: 1, rear: spin, fl: lerp(58, -25, reach), flLen: lerp(38, 60, reach), rl: 14 + 50 * tuck * (1 - sm(2.4, 2.9, lt)), rlLen: 62 - 20 * tuck * (1 - sm(2.4, 2.9, lt)), tail: lerp(0, 50, spin), bend: 18 * (1 - sm(2.3, 2.9, lt)), hiR: 1 - sm(2.6, 3, lt) * .5 });
  spinArrow(ctx, 610, 820, 120, K.pink, sm(1.4, 2.3, lt), -1);
  pill(ctx, 300, 520, popK(lt, .35), 'Back legs tucked', K.pink, '#fff', 36);
  pill(ctx, 540, 1110, popK(lt, 1.85), 'Back half follows', K.pink, '#fff', 38);
} });
// H: a super flexible spine
SHOTS.push({ start: 22.4, end: 25.76, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 3.36, .05);
  const xr = sm(.5, 1.1, lt), wave = 14 * sm(1.0, 1.6, lt);
  drawCat(ctx, 540, 820, 1.6, { front: 1, rear: 1, fl: -6, rl: 8, tail: 40, xray: xr, spineWave: wave, spinePh: t * 4, bend: 10 * Math.sin(t * 2.2) * sm(1.4, 2, lt) });
  pill(ctx, 540, 520, popK(lt, 1.05), 'Super flexible spine', '#5ec8ff', K.ink, 40);
  pill(ctx, 540, 1110, popK(lt, 1.7), 'Bends and twists', K.purple, '#fff', 36);
} });
// I: 1894, a French scientist films a falling cat
SHOTS.push({ start: 25.76, end: 30.16, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 4.4, .04);
  const slide = kf(lt, [[0, 900], [.6, 0, easeOut], [4.4, -260, t => t]]);
  // film strip
  const y0 = 600, fh = 330, fw = 290, n = 7;
  ctx.save(); ctx.translate(slide, 0);
  rrect(ctx, -200, y0 - 60, 2400, fh + 120, 12); ctx.fillStyle = '#1b1238'; ctx.fill();
  for (let i = 0; i < 70; i++) { rrect(ctx, -180 + i * 34, y0 - 44, 18, 22, 4); ctx.fillStyle = '#3a2d6a'; ctx.fill(); rrect(ctx, -180 + i * 34, y0 + fh + 22, 18, 22, 4); ctx.fill(); }
  for (let i = 0; i < n; i++) {
    const fx = 40 + i * (fw + 24); rrect(ctx, fx, y0, fw, fh, 8); ctx.fillStyle = '#f3e6c8'; ctx.fill();
    const u = i / (n - 1);
    ctx.save(); rrect(ctx, fx, y0, fw, fh, 8); ctx.clip();
    drawCat(ctx, fx + fw / 2, y0 + 90 + u * 160, .62, { mono: '#4a3426', front: sm(.15, .5, u), head: sm(.05, .35, u), rear: sm(.4, .8, u), fl: lerp(-12, -25, u), rl: 14, tail: lerp(-20, 50, u), bend: 16 * Math.sin(Math.PI * u), halo: false });
    ctx.restore();
  }
  ctx.restore();
  pill(ctx, 540, 380, popK(lt, .2, .4), '1894', K.yellow, K.ink, 64);
  pill(ctx, 540, 1170, popK(lt, 1.7), 'Étienne-Jules Marey', K.blue, '#fff', 38);
  pill(ctx, 540, 1260, popK(lt, 2.3), 'first photos of the flip', K.purple, '#fff', 32);
} });
// J: kittens master it by about 7 weeks
SHOTS.push({ start: 30.16, end: 32.88, tr: 'fade', draw(ctx, lt, t) {
  space(ctx, t, 0, 0); push(ctx, lt, 2.72, .06);
  const cyc = ((lt + .3) % 1.3) / 1.3;
  const fF = sm(.1, .45, cyc), fR = sm(.35, .7, cyc), y = 760 + 120 * Math.sin(Math.PI * cyc) * 0;
  drawCat(ctx, 540, y + 20 * Math.sin(t * 3), .8, { headScale: 1.35, front: fF, rear: fR, head: sm(0, .35, cyc), fl: lerp(-12, -20, fR), rl: 14, tail: lerp(-20, 40, fR), bend: 14 * Math.sin(Math.PI * cyc) });
  spinArrow(ctx, 540, y + 20 * Math.sin(t * 3), 150, hexA(K.purple, .7), 1, 1);
  pill(ctx, 540, 1060, popK(lt, 1.7, .4), '7 weeks old', K.green, '#0d2a1e', 52);
  pill(ctx, 540, 470, popK(lt, .2), 'Kittens', K.pink, '#fff', 40);
} });
// K: payoff: one half at a time, the full move as a strip, feet first
SHOTS.push({ start: 32.88, end: 36.42, tr: 'cut', draw(ctx, lt, t) {
  space(ctx, t, 0, -lt * 6); push(ctx, lt, 3.54, .03);
  const P = [
    [430, { front: 0, rear: 0, fl: -12, rl: 14, tail: -20 }, '1 Upside down', K.blue, 1],
    [660, { front: .6, head: 1, rear: 0, fl: 55, rl: 12, bend: 14, tail: 10 }, '2 Front turns', K.purple, -1],
    [890, { front: 1, rear: .4, fl: 50, rl: 30, bend: 12, tail: 30 }, '3 Back follows', K.pink, 1],
    [1110, { front: 1, rear: 1, fl: -25, rl: 12, tail: 50 }, '4 Feet down', K.green, -1],
  ];
  dashedV(ctx, 540, 330, 1210, K.purple, .5 * clamp(lt * 3));
  P.forEach(([y, o, lab, col, side], i) => {
    const t0 = .1 + i * .38, k = clamp((lt - t0) / .4); if (k <= 0) return;
    const e = backOut(k);
    ctx.save(); ctx.globalAlpha = clamp(k * 3); drawCat(ctx, 540, y - 220 * (1 - e), .82, o); ctx.restore();
    pill(ctx, side > 0 ? 830 : 250, y - 64, popK(lt, t0 + .2), lab, col, col === K.green ? '#0d2a1e' : '#fff', 30);
  });
  floorLine(ctx, 1225, sm(1.7, 2.0, lt), K.green, 500);
  const pulse = lt > 2.1 ? Math.sin(Math.PI * clamp((lt - 2.1) / .4)) : 0;
  hero(ctx, 540, 250, popK(lt, 2.1, .4) * (1 + .05 * pulse), 'One half at a time');
} });
