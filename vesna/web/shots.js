// ---------- characters ----------
const YOU = { cols: PAL.red, hat: 'none', belt: false };
const VESNA = { cols: ['#2a3f8f', '#2a3f8f'], hat: 'none', belt: false, blush: true };
const DOC = { cols: ['#f4f6f8', '#f4f6f8'], hat: 'none', belt: false };
const MEDIC = { cols: ['#5b7a3a', '#5b7a3a'], hat: 'none', belt: true };
const REPORTER = { cols: PAL.yellow, hat: 'none', belt: false };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
function vesna(ctx, o) {
  vesnaBun(ctx, o.x, o.y, o.s, o.lean || 0);
  drawStick(ctx, C(VESNA, o));
  vesnaCap(ctx, o.x, o.y, o.s, o.lean || 0, o.headTilt || 0);
}
const fallArms = (t, k = 1) => ({ L: [2.4 + Math.sin(t * 14) * .35 * k, .5], R: [2.4 + Math.sin(t * 14 + 2) * .35 * k, .5] });
const fallLegs = t => ({ L: [.5 + Math.sin(t * 12) * .3, -.9], R: [.3 + Math.sin(t * 12 + 1.5) * .3, -.7] });
function skyBG(ctx, cam, top = '#3ea6ee', bot = '#c9ecfb') { applyCam(ctx, cam, .08); drawSky(ctx, top, bot, -600, 2400); }
function flash(ctx, a, col = '#fff') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function pop(lt, t0, d = .3) { return lt < t0 ? 0 : backOut(clamp((lt - t0) / d)); }

const SHOTS = [];
// A: hook. You, falling from a tiny plane, clouds rushing up, an altitude counter
SHOTS.push({ start: 0, end: 4.1, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 6);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: Math.sin(t * 2) * .02 };
  skyBG(ctx, cam, '#2f8fe0', '#bfe6fb');
  applyCam(ctx, cam, .2); drawPlane(ctx, 760 + lt * 40, 330 - lt * 25, .32, { rot: -.05 });
  applyCam(ctx, cam, .6); fallClouds(ctx, lt, 900, 3);
  speedLines(ctx, lt, .7);
  applyCam(ctx, cam, 1);
  const sp = Math.sin(t * 3) * .15;
  drawStick(ctx, C(YOU, { x: 540, y: 1120 + Math.sin(t * 5) * 20, s: 720, lean: sp, shadow: false, arms: fallArms(t), legs: fallLegs(t),
    face: { eyes: 'wide', mouth: 'teeth', browAng: -.35, browUp: 1 }, headTilt: -.1 }));
  sweat(ctx, 760, 440 + lt * 40, 40); sweat(ctx, 330, 480 + lt * 30, 30, clamp(lt * 2));
  // altitude tag
  const k = pop(lt, 1.35);
  ctx.save(); ctx.translate(540, 1640); ctx.scale(k, k);
  rrect(ctx, -270, -70, 540, 140, 40); fillStroke(ctx, '#ffd23a', 10);
  text(ctx, `${Math.round(lerp(10000, 9400, clamp((lt - 1.4) / 2.6))).toLocaleString('en-US')} m`, 0, 4, 84, INK, INK, 0);
  ctx.restore();
  // no parachute
  const np = pop(lt, 3.25);
  if (np > 0) { ctx.save(); ctx.translate(820, 760); ctx.scale(np, np); ctx.rotate(.12); rrect(ctx, -150, -60, 300, 120, 20); fillStroke(ctx, '#fff', 8); text(ctx, 'NO', 0, 4, 70, '#e0392f', INK, 0); line(ctx, -120, -40, 120, 40, 12, '#e0392f'); ctx.restore(); }
} });
// B: "But in 1972": the airliner cruising, the year stamps in
SHOTS.push({ start: 4.1, end: 6.0, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + lt * 30, y: 960 + hh[1], z: 1.05 + lt * .04, r: 0 };
  skyBG(ctx, cam, '#3a9de8', '#d8f0fc');
  applyCam(ctx, cam, .1); drawSun(ctx, 860, 300, 80, t, .8);
  applyCam(ctx, cam, .25); drawCloud(ctx, 180 - lt * 30, 520, 120, 2); drawCloud(ctx, 900 - lt * 20, 760, 90, 4);
  applyCam(ctx, cam, .5); drawCloud(ctx, 760 - lt * 120, 1650, 160, 5); drawCloud(ctx, 120 - lt * 140, 1500, 130, 6);
  applyCam(ctx, cam, 1);
  drawPlane(ctx, 520 + lt * 60, 1000 + Math.sin(t * 2) * 8, .95, { rot: -.03 });
  const k = pop(lt, .35, .35);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 520); ctx.scale(k, k); ctx.rotate(-.05);
  text(ctx, '1972', 0, 0, 230, '#fff', INK, 26); ctx.restore();
} });
// C: Vesna in the cabin, proud; at "survived" stars
SHOTS.push({ start: 6.0, end: 10.1, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 1000 + hh[1], z: 1 + lt * .03, r: 0 };
  applyCam(ctx, cam, .3); ctx.fillStyle = '#e9dcc6'; ctx.fillRect(-500, -500, 2100, 3000);
  for (let i = 0; i < 4; i++) { rrect(ctx, -60 + i * 340, 520, 120, 150, 50); fillStroke(ctx, '#9fd3f2', 8); drawCloud(ctx, i * 340 + ((t * 80) % 120), 610, 30, i, .9); }
  ctx.fillStyle = 'rgba(40,30,60,.08)'; ctx.fillRect(-500, 300, 2100, 60);
  applyCam(ctx, cam, .7);
  for (const x of [-40, 1120]) for (let r = 0; r < 3; r++) { rrect(ctx, x - 130 + (x > 540 ? -r * 60 : r * 60), 900 + r * 220, 260, 330, 50); fillStroke(ctx, '#c8433a', 8); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7d8794'; ctx.fillRect(-300, 1650, 1700, 700);
  const wave = lt > 1.0 && lt < 2.4;
  const thumbs = lt > 3.3;
  vesna(ctx, { x: 540, y: 1700, s: 950, face: { eyes: thumbs ? 'happy' : 'normal', mouth: thumbs ? 'grin' : 'smile', look: [0, 0] },
    arms: { L: [.3, -.1], R: thumbs ? [2.1, -.9] : wave ? [2.6 + Math.sin(t * 12) * .25, .2] : [.4, -.6] }, headTilt: Math.sin(t * 1.5) * .04,
    prop: (c, k, h) => { if (k === 'L') { rrect(c, h[0] - .09, h[1] - .015, .18, .02, .008); fillStroke(c, '#d8dde6', .01); circle(c, h[0] - .04, h[1] - .04, .025); fillStroke(c, '#fff', .008); } } });
  // name tag
  const k = pop(lt, .9);
  ctx.save(); ctx.translate(540, 520); ctx.scale(k, k); rrect(ctx, -300, -70, 600, 140, 30); fillStroke(ctx, '#fff', 9); text(ctx, 'VESNA VULOVIĆ', 0, 4, 62, '#2a3f8f', INK, 0); ctx.restore();
  if (thumbs) { const a = clamp((lt - 3.3) * 3); for (let i = 0; i < 5; i++) star5(ctx, 540 + Math.cos(i * 1.3 + t) * 380, 900 + Math.sin(i * 1.7 + t) * 200, 30 * a, t * 2 + i); }
} });
// D: the plane breaks apart
SHOTS.push({ start: 10.1, end: 13.2, tr: 'cut', draw(ctx, lt, t) {
  const TB = .55; const it = lt - TB;
  const sh = it > 0 ? shake(t, 30 * Math.exp(-it * 3), 3) : [0, 0];
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + sh[0], y: 960 + hh[1] + sh[1], z: 1.05 + lt * .03, r: 0 };
  skyBG(ctx, cam, '#3a9de8', '#d8f0fc');
  applyCam(ctx, cam, .25); drawCloud(ctx, 200, 400, 120, 2); drawCloud(ctx, 900, 1500, 120, 3);
  applyCam(ctx, cam, 1);
  const split = it > 0 ? easeOut(clamp(it / 2.2)) : 0;
  drawPlane(ctx, 540, 980 + Math.max(0, it) * 60, .95, { rot: -.03 + split * .1, split });
  if (it > 0) {
    const R = rng(5);
    for (let i = 0; i < 12; i++) { const a = R() * TAU, v = 300 + R() * 400; const x = 540 + 120 * .95 + Math.cos(a) * v * it, y = 980 + Math.sin(a) * v * it + 300 * it * it; ctx.save(); ctx.translate(x, y); ctx.rotate(it * 6 + i); rrect(ctx, -18, -10, 36, 20, 4); fillStroke(ctx, i % 2 ? '#f7f9fb' : '#9aa3ad', 5); ctx.restore(); }
    puff(ctx, 540 + 110, 980, 160 * (1 + it * .6), t, '#e9e4dc', 3, clamp(1 - it * .45));
    puff(ctx, 540 + 160, 1020, 120 * (1 + it * .5), t, '#cfc8be', 8, clamp(1 - it * .5));
    if (it < .35) burst(ctx, 540 + 120, 980, 260 * (1 + it * 2), 13, '#ffb43a', 4);
  }
  flash(ctx, it > 0 ? .8 * Math.exp(-it * 8) : 0);
  // map hint: Czechoslovakia tag
  const k = pop(lt, 1.9);
  ctx.save(); ctx.translate(540, 1620); ctx.scale(k, k); rrect(ctx, -330, -60, 660, 120, 30); fillStroke(ctx, '#fff', 8); text(ctx, 'CZECHOSLOVAKIA', 0, 4, 58, INK, INK, 0); ctx.restore();
} });
// E: Vesna trapped inside a falling chunk of fuselage
SHOTS.push({ start: 13.2, end: 16.5, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 6);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + lt * .05, r: Math.sin(t * 1.3) * .03 };
  skyBG(ctx, cam, '#3184d6', '#b9dcf5');
  applyCam(ctx, cam, .6); fallClouds(ctx, lt, 1100, 9);
  speedLines(ctx, lt, .8);
  applyCam(ctx, cam, 1);
  const rot = Math.sin(lt * 1.4) * .22 - .1; const fx = 540, fy = 950;
  drawFuselageBack(ctx, fx, fy, 1.15, rot);
  // Vesna wedged between seats, out cold
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(rot); ctx.translate(-fx, -fy);
  vesna(ctx, { x: fx + 40, y: fy + 200, s: 420, lean: -.25, shadow: false, legs: { L: [1.3, -1.6], R: [1.1, -1.4] }, arms: { L: [1.6, -.4], R: [2.0, -.8] },
    face: { eyes: lt > 1.0 ? 'spiral' : 'wide', mouth: lt > 1.0 ? 'o' : 'teeth' }, headTilt: .3 });
  ctx.restore();
  drawFuselageFront(ctx, fx, fy, 1.15, rot);
  if (lt > 1.0) for (let i = 0; i < 3; i++) star5(ctx, fx + 40 + Math.cos(t * 4 + i * 2.1) * 120, fy - 220 + Math.sin(t * 4 + i * 2.1) * 30, 22, t * 3);
  // "trapped" bands
  const k = pop(lt, .55);
  ctx.save(); ctx.translate(540, 1620); ctx.scale(k, k); rrect(ctx, -230, -60, 460, 120, 30); fillStroke(ctx, '#ffd23a', 8); text(ctx, 'TRAPPED', 0, 4, 64, INK, INK, 0); ctx.restore();
} });
// F: the chunk hits a snowy, wooded slope: trees bend, deep snow
SHOTS.push({ start: 16.5, end: 21.5, tr: 'whip', draw(ctx, lt, t) {
  const TI = .2, TS = 3.4; const it = lt - TI;
  const sh = it > 0 ? shake(t, 26 * Math.exp(-it * 2.5), 3, 1) : [0, 0];
  const sh2 = lt > TS ? shake(t, 30 * Math.exp(-(lt - TS) * 2.5), 3, 2) : [0, 0];
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + sh[0] + sh2[0] + lt * 20, y: 1000 + hh[1] + sh[1] + sh2[1], z: kf(lt, [[0, .92], [5, 1.06]]), r: 0 };
  skyBG(ctx, cam, '#7fb8e6', '#e3f1fb');
  applyCam(ctx, cam, .2); drawMountains(ctx, 1050);
  applyCam(ctx, cam, 1);
  const slope = .42, y0 = 900;
  drawSlope(ctx, y0, slope, t);
  const gy = x => y0 + x * slope;
  // chunk path: drops in at top-left, rides down through the trees, buries itself in a snow bank
  const px = kf(lt, [[0, -150], [TI, 170, easeIn], [TS, 770, x => 1 - Math.pow(1 - x, 2)], [5, 800]]);
  const pyAir = kf(lt, [[0, -600], [TI, gy(170) - 120, easeIn]]);
  const py = lt < TI ? pyAir : gy(px) - 110 + (lt > TS ? 40 * easeOut(clamp((lt - TS) / .4)) : 0);
  const prot = lt < TI ? .6 : Math.atan(slope) + Math.sin(lt * 9) * .05 * (lt < TS ? 1 : 0);
  // trees: bend when the chunk passes
  const trees = [[90, 1.05], [330, 1.15], [520, .95], [640, 1.2], [980, 1.0], [-60, .9]];
  const treeDraw = (front) => trees.forEach(([x, s], i) => {
    if ((i % 2 === 0) !== front) return;
    const d = px - x; const hit = lt > TI && Math.abs(d) < 160;
    const bend = hit ? clamp(1 - Math.abs(d) / 160) * 3 * Math.sign(d || 1) : (lt > TI && d > 160 ? Math.sin((d - 160) / 30) * Math.exp(-(d - 160) / 120) * 1.2 : 0);
    drawPine(ctx, x, gy(x) + 10, s, bend, 1);
  });
  treeDraw(false);
  ctx.save(); ctx.translate(px, py); ctx.rotate(prot); ctx.scale(.42, .42);
  fuselageShape(ctx, 760, 520); fillStroke(ctx, '#f7f9fb', 14);
  ctx.save(); fuselageShape(ctx, 760, 520); ctx.clip(); ctx.fillStyle = '#2f63c9'; ctx.fillRect(-500, 30, 1000, 40); ctx.fillStyle = '#e0392f'; ctx.fillRect(-500, 70, 1000, 18);
  for (let i = 0; i < 5; i++) { rrect(ctx, -300 + i * 130, -100, 60, 70, 26); fillStroke(ctx, '#3b4a66', 7); } ctx.restore();
  ctx.restore();
  treeDraw(true);
  // snow sprays: at tree impact and at the bank
  if (it > 0) { for (let i = 0; i < 3; i++) puff(ctx, px - 60 + i * 50, py - 40, 80 * (1 + it), t, '#ffffff', 11 + i, clamp(1 - it * .7)); burst(ctx, px, py - 60, it < .25 ? 200 : 0, 12, '#ffffff', 3); }
  if (lt > TS) { const k = lt - TS; for (let i = 0; i < 5; i++) puff(ctx, px - 120 + i * 70, py - 60 - k * 80, 120 * (1 + k * .8), t, '#ffffff', 21 + i, clamp(1.4 - k * .6)); }
  snowfall(ctx, t, .8);
  const k = pop(lt, 3.6);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 1620); ctx.scale(k, k); rrect(ctx, -270, -60, 540, 120, 30); fillStroke(ctx, '#fff', 8); text(ctx, 'DEEP SNOW', 0, 4, 64, '#2f63c9', INK, 0); ctx.restore();
} });
// G1: a doctor and a blood pressure gauge reading low
SHOTS.push({ start: 21.5, end: 23.85, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .04, r: 0 };
  applyCam(ctx, cam, .3); ctx.fillStyle = '#cfe8ef'; ctx.fillRect(-500, -500, 2100, 3000); ctx.fillStyle = '#b5d8e3'; ctx.fillRect(-500, 1450, 2100, 900);
  applyCam(ctx, cam, 1);
  const pt = lt > .9;
  drawStick(ctx, C(DOC, { x: 300, y: 1870, s: 1000, face: { eyes: 'normal', mouth: pt ? 'o' : 'flat', browAng: .2, look: [.8, -.2] }, arms: { L: [.3, -.1], R: pt ? [1.9, -.2] : [.6, -.8] } }));
  doctorMirror(ctx, 300, 1870, 1000);
  const v = kf(lt, [[.3, .65], [1.4, .12, backOut]]);
  gauge(ctx, 760, 620, 230, v);
} });
// G2: she blacks out, a shield wraps her heart
SHOTS.push({ start: 23.85, end: 26.65, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .05, r: 0 };
  skyBG(ctx, cam, '#3184d6', '#b9dcf5');
  applyCam(ctx, cam, .6); fallClouds(ctx, lt, 500, 4);
  applyCam(ctx, cam, 1);
  const out = clamp((lt - .3) / .6);
  vesna(ctx, { x: 540, y: 1250, s: 820, shadow: false, lean: Math.sin(t) * .08, arms: { L: [lerp(2.4, 1.2, out), lerp(.5, 0, out)], R: [lerp(2.4, 1.3, out), lerp(.5, 0, out)] }, legs: { L: [.4, -.5], R: [.3, -.4] },
    face: { eyes: out > .5 ? 'x' : 'wide', mouth: out > .5 ? 'flat' : 'o', blink: out }, headTilt: out * .3 });
  // dim to black at the edges
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createRadialGradient(540, 800, 200, 540, 900, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(5,5,15,${.85 * out})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  // zzz
  if (out > .6) for (let i = 0; i < 3; i++) { const p = ((lt * .8 + i / 3) % 1); text(ctx, 'z', 760 + p * 120, 420 - p * 200, 50 + i * 16, '#fff', INK, 8); }
  // heart + shield
  const k = pop(lt, 1.9);
  if (k > 0) { ctx.save(); ctx.translate(540, 780); ctx.scale(k, k); heart(ctx, 0, 0, 90); shieldShape(ctx, 0, 0, 170, '#3fa35b', 1); ctx.restore(); }
} });
// H: a villager, a wartime medic, finds her in the snow
SHOTS.push({ start: 26.65, end: 30.5, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 1000 + hh[1], z: 1 + lt * .03, r: 0 };
  skyBG(ctx, cam, '#8fc0e8', '#eef6fb');
  applyCam(ctx, cam, .2); drawMountains(ctx, 900);
  applyCam(ctx, cam, .5); drawPine(ctx, 80, 1100, .9); drawPine(ctx, 950, 1060, 1.1);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = SNOW; ctx.fillRect(-500, 1150, 2100, 1400); line(ctx, -500, 1150, 1600, 1150, 8);
  // chunk of fuselage half buried
  ctx.save(); ctx.translate(360, 1250); ctx.rotate(-.12); ctx.scale(.55, .55); fuselageShape(ctx, 760, 520); fillStroke(ctx, '#f7f9fb', 14); ctx.restore();
  ctx.fillStyle = SNOW; ellipse(ctx, 360, 1420, 420, 90); ctx.fill();
  // Vesna lying in the snow
  vesna(ctx, { x: 560, y: 1560, s: 500, lean: -1.45, shadow: false, arms: { L: [.4, -.2], R: [.6, -.3] }, legs: { L: [.15, -.1], R: [.2, -.2] },
    face: { eyes: lt > 2.9 ? 'half' : 'x', mouth: 'flat', blink: lt > 2.9 ? .5 : 0 } });
  // the medic walks in, kneels
  const kneel = clamp((lt - 1.4) / .5);
  const mx = kf(lt, [[0, 1250], [1.4, 700]]);
  const legs = kneel > 0 ? { L: [lerp(.1, 1.4, kneel), lerp(-.1, -2.2, kneel)], R: [lerp(.1, -.2, kneel), lerp(-.1, -1.6, kneel)] } : { L: [Math.sin(t * 9) * .5, -Math.max(0, Math.sin(t * 9 + 1)) * .6], R: [-Math.sin(t * 9) * .5, -Math.max(0, -Math.sin(t * 9 + 1)) * .6] };
  const my = 1700 + kneel * 110;
  drawStick(ctx, C(MEDIC, { x: mx, y: my, s: 760, flip: -1, lean: kneel * -.25, legs, arms: kneel > 0 ? { L: [1.5, -.6], R: [1.2, -.3] } : { L: [.3, -.2], R: [.5, -.6] },
    face: { eyes: 'normal', mouth: kneel > 0 ? 'o' : 'flat', browAng: -.2, look: [1, .4] },
    prop: (c, k, h) => { if (k === 'R' && kneel === 0) { rrect(c, h[0] - .07, h[1], .14, .1, .02); fillStroke(c, '#6b4a2e', .012); rrect(c, h[0] - .03, h[1] + .03, .06, .02, .005); c.fillStyle = '#fff'; c.fill(); } } }));
  flatCap(ctx, mx, my, 760);
  // heartbeat line
  const hb = pop(lt, 2.6);
  if (hb > 0) { ctx.save(); ctx.translate(540, 620); ctx.scale(hb, hb); rrect(ctx, -300, -110, 600, 220, 40); fillStroke(ctx, '#1d2a33', 8);
    ctx.beginPath(); const pts = [[-260, 0], [-90, 0], [-60, -70], [-20, 80], [10, -30], [40, 0], [260, 0]]; const L = clamp((lt - 2.6) * 1.2); ctx.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { const k = clamp(L * (pts.length - 1) - (i - 1)); if (k <= 0) break; ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); }
    ctx.lineWidth = 12; ctx.strokeStyle = '#4fe07a'; ctx.stroke(); ctx.restore(); }
  snowfall(ctx, t, .7, 8);
} });
// I: hospital: casts, then walking again on crutches
SHOTS.push({ start: 30.5, end: 34.45, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const TW = 2.55; const walking = lt > TW;
  const cam = { x: 540 + hh[0] + (walking ? (lt - TW) * 40 : 0), y: 1000 + hh[1], z: 1 + lt * .02, r: 0 };
  applyCam(ctx, cam, .3); ctx.fillStyle = '#dff0e8'; ctx.fillRect(-500, -500, 2100, 3000); ctx.fillStyle = '#c3e0d2'; ctx.fillRect(-500, 1500, 2100, 900);
  rrect(ctx, 700, 380, 260, 200, 20); fillStroke(ctx, '#9fd3f2', 8);
  applyCam(ctx, cam, 1);
  if (!walking) {
    bed(ctx, 540, 1350, 1.2);
    // Vesna lying, casts
    vesna(ctx, { x: 640, y: 1290, s: 560, lean: -1.57, shadow: false, arms: { L: [.2, -.1], R: [.3, -.2] }, legs: { L: [.05, 0], R: [.05, 0] }, face: { eyes: 'normal', mouth: 'frown', look: [0, -.5] } });
    // casts on legs, bandage on head
    rrect(ctx, 470, 1228, 200, 46, 22); fillStroke(ctx, '#ffffff', 8); rrect(ctx, 470, 1278, 200, 46, 22); fillStroke(ctx, '#ffffff', 8);
    ctx.save(); ctx.translate(212, 1290); ctx.beginPath(); ctx.arc(0, 0, 112, Math.PI * .55, Math.PI * 1.45); ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
    const labels = [['SKULL', 230, 1030, .0], ['LEGS', 600, 1080, .75], ['SPINE', 420, 1560, 1.35]];
    for (const [s, x, y, t0] of labels) { const k = pop(lt, t0); if (k > 0) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.06); rrect(ctx, -140, -48, 280, 96, 24); fillStroke(ctx, '#e0392f', 7); text(ctx, s, 0, 3, 52, '#fff', INK, 0); ctx.restore(); } }
  } else {
    const wt = lt - TW; const x = 260 + wt * 230;
    const step = Math.sin(wt * 7);
    vesna(ctx, { x, y: 1700, s: 760, lean: .06, arms: { L: [.55 + step * .15, -.1], R: [.55 - step * .15, -.1] }, legs: { L: [step * .35, -.2], R: [-step * .35, -.2] },
      face: { eyes: 'happy', mouth: 'grin' },
      prop: (c, k, h) => { rrect(c, h[0] - .012, h[1] - .02, .024, .4, .01); fillStroke(c, '#9aa3ad', .01); } });
    for (let i = 0; i < 4; i++) sparkle(ctx, x + Math.cos(i * 1.6 + t * 2) * 300, 900 + Math.sin(i * 2.1 + t * 2) * 150, 30, clamp(wt * 2));
  }
} });
// J: journalists doubt the altitude, but the record stamps down
SHOTS.push({ start: 34.45, end: 39.3, tr: 'whip', draw(ctx, lt, t) {
  const TR = 3.35; const it = lt - TR;
  const sh = it > 0 ? shake(t, 22 * Math.exp(-it * 4), 3) : [0, 0];
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + sh[0], y: 960 + hh[1] + sh[1], z: 1 + lt * .025, r: 0 };
  applyCam(ctx, cam, .3); ctx.fillStyle = '#f2e3c4'; ctx.fillRect(-500, -500, 2100, 3000); ctx.fillStyle = '#e0cda6'; ctx.fillRect(-500, 1500, 2100, 900);
  applyCam(ctx, cam, 1);
  newspaper(ctx, 540, 720, .9, -.04, 'MUCH LOWER?', 'claim, 2009');
  for (const [x, f] of [[180, 1], [900, -1]]) {
    drawStick(ctx, C(REPORTER, { x, y: 2080, s: 820, flip: f, face: { eyes: 'squint', mouth: 'smirk', browOne: 1 }, arms: { L: [.3, -.1], R: [1.3, -1.4] },
      prop: (c, k, h) => { if (k === 'R') { rrect(c, h[0] - .04, h[1] - .1, .08, .1, .01); fillStroke(c, '#fff', .01); } } }));
    fedora(ctx, x, 2080, 820);
  }
  const qa = pop(lt, 1.6); if (qa > 0) { text(ctx, '?', 300, 900, 200 * qa, '#ffd23a', INK, 18); text(ctx, '?', 800, 860, 160 * qa, '#ffd23a', INK, 16); }
  if (it > 0 && it < .3) burst(ctx, 540, 900, 600 * (1 + it * 2), 14, '#ffe680', 5);
  if (it > -0.25) {
    const k = it < 0 ? 0 : 1; const drop = it < 0 ? 1 - (it + .25) / .25 : 0;
    ctx.save(); ctx.translate(540, 900 - drop * 900); ctx.rotate(.05); const sc = it < 0 ? 1.4 : lerp(1.15, 1, clamp(it / .15)); ctx.scale(sc, sc);
    plaque(ctx, 0, 0, 1.2, ['WORLD RECORD', '10,160 m', 'highest fall survived']); ctx.restore();
  }
  flash(ctx, it > 0 ? .5 * Math.exp(-it * 10) : 0);
} });
// K: payoff: could you survive? only with impossible luck
SHOTS.push({ start: 39.3, end: 44.5, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: Math.sin(t) * .01 };
  skyBG(ctx, cam, '#2f8fe0', '#bfe6fb');
  applyCam(ctx, cam, .6); fallClouds(ctx, lt, 700, 3);
  applyCam(ctx, cam, 1);
  const lucky = lt > 1.45;
  drawStick(ctx, C(YOU, { x: 540, y: 1180, s: 760, shadow: false, lean: Math.sin(t * 2) * .1, arms: lucky ? { L: [2.6, .3], R: [2.7, .2] } : fallArms(t, .6), legs: fallLegs(t),
    face: lucky ? { eyes: 'wide', mouth: 'o', browUp: 1 } : { eyes: 'normal', mouth: 'frown', browAng: -.3, look: [0, -.6] },
    prop: (c, k, h) => { if (lucky && k === 'R') clover(c, h[0], h[1] - .08, .09, Math.sin(t * 3) * .3); } }));
  if (!lucky) text(ctx, '?', 840, 420, 220, '#ffd23a', INK, 18);
  else { for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i + t * 1.5) * 380, 520 + Math.sin(i * 1.3 + t * 1.5) * 180, 34, clamp((lt - 1.45) * 3));
    const k = pop(lt, 2.2); ctx.save(); ctx.translate(540, 1640); ctx.scale(k, k); rrect(ctx, -330, -66, 660, 132, 36); fillStroke(ctx, '#3fa35b', 9); text(ctx, 'PURE LUCK', 0, 4, 70, '#fff', INK, 0); ctx.restore(); }
} });
