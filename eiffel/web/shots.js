// ---------- characters ----------
const YOU = { cols: PAL.blue, hat: 'none', belt: false };
const PAL2 = { cols: PAL.yellow, hat: 'none', belt: false };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
function pop(lt, t0, d = .3) { return lt < t0 ? 0 : backOut(clamp((lt - t0) / d)); }
function flash(ctx, a, col = '#fff') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function beret(ctx, x, y, s, col = '#c8302a') {
  const hx = x, hy = y - .765 * s; ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  ellipse(ctx, .02, -.17, .2, .07, -.15); fillStroke(ctx, col, .016); line(ctx, .02, -.24, .04, -.29, .018); ctx.restore();
}
function summerSky(ctx, cam) { applyCam(ctx, cam, .08); drawSky(ctx, '#2f9be6', '#cdeefc', -600, 2400); }
function winterSky(ctx, cam) { applyCam(ctx, cam, .08); drawSky(ctx, '#7aa3c8', '#e6eef5', -600, 2400); }
function ground(ctx, y, col = '#8fcf6a') { ctx.fillStyle = col; ctx.fillRect(-800, y, 2700, 2000); line(ctx, -800, y, 1900, y, 8); }

const SHOTS = [];
// A: hook. The tower stretches upward under the summer sun, a tourist gawps
SHOTS.push({ start: 0, end: 4.65, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 1000 + hh[1], z: 1 + lt * .03, r: 0 };
  summerSky(ctx, cam);
  applyCam(ctx, cam, .1); drawSun(ctx, 860, 330, 95, t, 1.3);
  applyCam(ctx, cam, .2); drawCloud(ctx, 180, 520, 100, 1);
  applyCam(ctx, cam, .45); drawParis(ctx, 1500, t);
  applyCam(ctx, cam, 1); ground(ctx, 1560, '#9fd27a');
  const grow = kf(lt, [[.8, 1], [2.2, 1.07, backOut], [3.0, 1.05], [3.6, 1.08, backOut]]);
  const top = drawEiffel(ctx, 470, 1560, 1150, { stretch: grow, heat: .15 + .1 * Math.sin(t * 3) });
  if (lt > 1.0) { const a = clamp((lt - 1) * 3); ctx.save(); ctx.globalAlpha = a; arrowV(ctx, 800, 700, 330 - (grow - 1) * 900); ctx.restore(); }
  drawStick(ctx, C(YOU, { x: 860, y: 1830, s: 520, face: { eyes: lt > 1.2 ? 'wide' : 'normal', mouth: lt > 1.2 ? 'o' : 'smile', look: [-.5, -1], browUp: lt > 1.2 ? 1 : 0 }, headTilt: -.2,
    arms: lt > 1.2 ? { L: [2.5, .3], R: [.4, -.1] } : POSE.idle.arms }));
  beret(ctx, 860, 1830, 520);
  if (lt > 3.2) text(ctx, '?', 980, 1020, 160 * pop(lt, 3.2), '#ffd23a', INK, 16);
} });
// B: a stick guy knocks on an iron girder: same size, surely?
SHOTS.push({ start: 4.65, end: 7.75, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .03, r: 0 };
  summerSky(ctx, cam);
  applyCam(ctx, cam, .3); drawEiffel(ctx, 900, 1500, 1400, {});
  applyCam(ctx, cam, 1); ground(ctx, 1580, '#c9b28a');
  ironBar(ctx, 120, 1000, 840, 130, 0);
  for (let i = 0; i < 8; i++) { circle(ctx, 170 + i * 105, 1000, 13); fillStroke(ctx, '#5b6068', 5); }
  const knock = lt > .6 && lt < 1.6 ? Math.abs(Math.sin((lt - .6) * 9)) : 0;
  drawStick(ctx, C(PAL2, { x: 300, y: 1850, s: 720, face: { eyes: lt > 1.7 ? 'smug' : 'normal', mouth: lt > 1.7 ? 'smirk' : 'flat', look: [.6, -.6] },
    arms: lt < 1.7 ? { L: [.3, -.1], R: { ik: [.28, -1.13 + knock * .06] } } : { L: [.9, -2.2], R: [.9, -2.2] } }));
  if (knock > .9) burst(ctx, 520, 1080, 50, 9, '#fff', 3);
  tag(ctx, 540, 640, pop(lt, 1.6), 'SAME SIZE?', '#fff', INK, 72, -.04);
} });
// C: but iron grows when it's hot: the bar heats up and stretches
SHOTS.push({ start: 7.75, end: 9.6, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .04, r: 0 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#ffb347', '#ffe3a0', -600, 2400);
  applyCam(ctx, cam, .2); drawSun(ctx, 540, 380, 140, t, 1.8);
  applyCam(ctx, cam, 1);
  const heat = clamp((lt - .2) / 1.2), grow = 1 + .25 * easeOut(heat);
  const len = 700 * grow;
  ironBar(ctx, 540 - len / 2, 1050, len, 140, heat, heat);
  if (heat > .1) { arrowH(ctx, 540 - len / 2 - 140, 540 - len / 2 - 30, 1050); arrowH(ctx, 540 + len / 2 + 30, 540 + len / 2 + 140, 1050); }
  for (let i = 0; i < 4; i++) { const p = (lt * .9 + i * .25) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * heat; ctx.beginPath(); ctx.moveTo(380 + i * 110, 930 - p * 200); ctx.bezierCurveTo(360 + i * 110, 880 - p * 200, 400 + i * 110, 840 - p * 200, 380 + i * 110, 790 - p * 200); ctx.lineWidth = 10; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore(); }
  tag(ctx, 540, 1620, pop(lt, .9), 'HOT = BIGGER', '#e0392f', '#fff', 70);
} });
// D: the mechanism: atoms jiggle and spread apart as the thermometer rises
SHOTS.push({ start: 9.6, end: 14.25, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .02, r: 0 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#1f2b4d', '#3a4f86', -600, 2400);
  applyCam(ctx, cam, 1);
  const heat = clamp((lt - .3) / 3.4);
  const gap = lerp(118, 150, easeOut(heat)), jig = lerp(3, 22, heat);
  const R = rng(3);
  ctx.save(); circle(ctx, 470, 900, 430); ctx.clip(); ctx.fillStyle = '#26365f'; ctx.fillRect(0, 400, 1000, 1000);
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
    const ph = R() * 10; const x = 470 + i * gap + Math.sin(t * 23 + ph) * jig, y = 900 + j * gap + Math.cos(t * 19 + ph * 1.3) * jig;
    circle(ctx, x, y, 46); fillStroke(ctx, mix('#5aa0f0', '#ff6a3a', heat), 7);
    ellipse(ctx, x - 14, y - 16, 14, 9, -.6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
  }
  ctx.restore();
  circle(ctx, 470, 900, 430); ctx.lineWidth = 16; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#d6dce3'; ctx.stroke();
  thermo(ctx, 970, 1080, 520, heat);
  tag(ctx, 470, 380, pop(lt, .7), 'IRON ATOMS', '#fff', INK, 60);
  if (heat > .6) { arrowH(ctx, 60, 230, 1530, '#ff8a3a', 14); arrowH(ctx, 720, 890, 1530, '#ff8a3a', 14); }
} });
// E: 1 m of iron, +1 degree, +0.012 mm under a magnifier
SHOTS.push({ start: 14.25, end: 20.1, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .02, r: 0 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#f4efe4', '#efe6d4', -600, 2400);
  applyCam(ctx, cam, 1);
  // graph paper
  ctx.strokeStyle = 'rgba(80,120,170,.15)'; ctx.lineWidth = 3; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo(i * 60, 0); ctx.lineTo(i * 60, 2000); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 70); ctx.lineTo(1100, i * 70); ctx.stroke(); }
  const heat = clamp((lt - 1.7) / .8);
  ironBar(ctx, 140, 700, 800, 100, heat * .5, 0);
  tag(ctx, 540, 520, pop(lt, .3), '1 METER', '#fff', INK, 64);
  thermo(ctx, 170, 1180, 280, .35 + heat * .15, '', '');
  tag(ctx, 380, 1060, pop(lt, 1.8), '+1°C', '#e0392f', '#fff', 64);
  const mk = pop(lt, 3.1, .4);
  if (mk > 0) {
    ctx.save(); ctx.translate(760, 1070); ctx.scale(mk, mk); ctx.translate(-760, -1070);
    magnifier(ctx, 760, 1070, 230, () => {
      ironBar(ctx, 440, 1070, 300, 160, .3, 0);
      rrect(ctx, 740, 990, 14, 160, 4); ctx.fillStyle = '#ff8a3a'; ctx.fill();
      text(ctx, '+0.012 mm', 760, 1185, 58, '#e0392f', '#fff', 10);
    });
    ctx.restore();
  }
} });
// F: that sounds tiny ... but the tower is 324 m tall
SHOTS.push({ start: 20.1, end: 24.5, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const TT = 1.35;
  if (lt < TT) {
    const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.1, r: 0 };
    summerSky(ctx, cam); applyCam(ctx, cam, 1); ground(ctx, 1600, '#c9b28a');
    drawStick(ctx, C(PAL2, { x: 540, y: 1900, s: 1000, face: { eyes: 'squint', mouth: 'flat', browAng: .3 }, arms: { L: [.3, -.1], R: { ik: [.2, -.85] } }, headTilt: .05 }));
    magnifier(ctx, 760, 620, 130, () => { line(ctx, 700, 620, 820, 620, 6, '#7a7f88'); });
    tag(ctx, 540, 280, pop(lt, .2), 'TINY', '#fff', INK, 70);
    return;
  }
  const k = lt - TT;
  const cam = { x: 540 + hh[0], y: kf(k, [[0, 1500], [2.2, 960]]) + hh[1], z: kf(k, [[0, 1.35], [2.2, 1.0]]), r: 0 };
  summerSky(ctx, cam);
  applyCam(ctx, cam, .2); drawCloud(ctx, 200, 500, 100, 3); drawCloud(ctx, 880, 820, 80, 4);
  applyCam(ctx, cam, .5); drawParis(ctx, 1650, t);
  applyCam(ctx, cam, 1); ground(ctx, 1700, '#9fd27a');
  drawEiffel(ctx, 440, 1700, 1380, {});
  drawStick(ctx, C(YOU, { x: 880, y: 1730, s: 150, face: { eyes: 'wide', mouth: 'o', look: [-.6, -1] }, headTilt: -.2 }));
  // height bracket
  const hk = clamp((k - .6) / .8);
  if (hk > 0) { ctx.save(); ctx.globalAlpha = hk; line(ctx, 830, 1700, 830, 320, 10); line(ctx, 800, 320, 860, 320, 10); line(ctx, 800, 1700, 860, 1700, 10); ctx.restore();
    tag(ctx, 830, 1000, pop(k, .9), '324 m', '#ffd23a', INK, 80, -.03); }
} });
// G1: a 40-degree swing: winter frost to summer heat
SHOTS.push({ start: 24.5, end: 28.1, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .02, r: 0 };
  // split: winter left, summer right
  applyCam(ctx, cam, .1);
  ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, 1040, 3000); ctx.clip(); drawSky(ctx, '#7aa3c8', '#e6eef5', -600, 2400); applyCam(ctx, cam, 1); ground(ctx, 1500, '#f4f8fc'); drawEiffel(ctx, 270, 1500, 900, { heat: 0 }); snowflakes(ctx, t, .9); ctx.restore();
  applyCam(ctx, cam, .1);
  ctx.save(); ctx.beginPath(); ctx.rect(540, -500, 1540, 3000); ctx.clip(); drawSky(ctx, '#2f9be6', '#cdeefc', -600, 2400); applyCam(ctx, cam, .2); drawSun(ctx, 900, 320, 80, t, 1.2); applyCam(ctx, cam, 1); ground(ctx, 1500, '#9fd27a'); drawEiffel(ctx, 810, 1500, 900, { heat: .45 }); ctx.restore();
  applyCam(ctx, cam, 1); line(ctx, 540, -200, 540, 2200, 12);
  const sw = clamp((lt - .4) / 2.2);
  thermo(ctx, 540, 1180, 640, lerp(.15, .9, sw));
  tag(ctx, 250, 560, pop(lt, 1.6), '-5°C', '#2f63c9', '#fff', 60);
  tag(ctx, 830, 560, pop(lt, 2.6), '35°C', '#e0392f', '#fff', 60);
  tag(ctx, 540, 1640, pop(lt, .5), '40° SWING', '#ffd23a', INK, 70);
} });
// G2: the multiplication, then +15 cm at the top
SHOTS.push({ start: 28.1, end: 31.45, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: 0 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#f4efe4', '#efe6d4', -600, 2400);
  applyCam(ctx, cam, 1);
  ctx.strokeStyle = 'rgba(80,120,170,.15)'; ctx.lineWidth = 3; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.moveTo(i * 60, 0); ctx.lineTo(i * 60, 2000); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 70); ctx.lineTo(1100, i * 70); ctx.stroke(); }
  const rows = [['324 m', 0], ['× 40°', .25], ['× 0.012 mm', .5]];
  rows.forEach(([s, t0], i) => { const k = pop(lt, t0); if (k > 0) { ctx.save(); ctx.translate(540, 360 + i * 150); ctx.scale(k, k); text(ctx, s, 0, 0, 100, INK, INK, 0); ctx.restore(); } });
  const lk = clamp((lt - .9) / .25); if (lk > 0) line(ctx, 540 - 330 * lk, 790, 540 + 330 * lk, 790, 12);
  const rk = pop(lt, 1.25, .35);
  if (rk > 0) { ctx.save(); ctx.translate(540, 950); ctx.scale(rk, rk); rrect(ctx, -330, -100, 660, 200, 50); fillStroke(ctx, '#ffd23a', 12); text(ctx, '≈ 15 cm', 0, 6, 130, INK, INK, 0); ctx.restore(); }
  // tower top with ruler
  const tk = clamp((lt - 1.8) / .8);
  if (tk > 0) {
    ctx.save(); ctx.globalAlpha = tk;
    ctx.beginPath(); ctx.rect(0, 1100, 1080, 820); ctx.clip();
    drawEiffel(ctx, 400, 4200, 3000, { stretch: 1 + .012 * easeOut(tk), heat: .4 });
    rrect(ctx, 640, 1180, 70, 560, 10); fillStroke(ctx, '#ffe7a0', 8);
    for (let i = 0; i < 12; i++) line(ctx, 640, 1200 + i * 45, i % 2 ? 670 : 690, 1200 + i * 45, 6);
    ctx.restore();
    if (tk > .5) arrowV(ctx, 800, 1520, 1240, '#ff8a3a', 14);
  }
} });
// H: in practice the iron heats unevenly: the real change is smaller
SHOTS.push({ start: 31.45, end: 35.8, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .02, r: 0 };
  summerSky(ctx, cam);
  applyCam(ctx, cam, .2); drawCloud(ctx, 700 + lt * 20, 380, 120, 5); drawCloud(ctx, 220 - lt * 10, 600, 90, 6);
  applyCam(ctx, cam, 1); ground(ctx, 1640, '#9fd27a');
  drawEiffel(ctx, 430, 1640, 1300, { patchy: clamp((lt - .4) / .8), heat: .2 });
  // the theory tag gets crossed out and shrinks
  const k = pop(lt, .3);
  tag(ctx, 830, 520, k, '15 cm', '#ffd23a', INK, 64);
  const ck = clamp((lt - 2.6) / .3); if (ck > 0) { line(ctx, 700, 560, 700 + 260 * ck, 480, 16, '#e0392f'); }
  tag(ctx, 830, 720, pop(lt, 3.6), 'less', '#fff', '#e0392f', 64, .06);
  tag(ctx, 830, 1060, pop(lt, 1.0), 'UNEVEN', '#fff', INK, 56);
} });
// I: the sun warms one side, the tower leans away (exaggerated)
SHOTS.push({ start: 35.8, end: 40.4, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .02, r: 0 };
  summerSky(ctx, cam);
  const sx = kf(lt, [[0, 1200], [1.0, 180]]);
  applyCam(ctx, cam, .2); drawSun(ctx, sx, 420, 100, t, 1.4);
  applyCam(ctx, cam, 1); ground(ctx, 1640, '#9fd27a');
  const lean = kf(lt, [[1.0, 0], [3.0, 240, backOut]]);
  drawEiffel(ctx, 560, 1640, 1250, { lean, heat: .2 + .25 * clamp(lt - 1) });
  if (lt > 2.6) arrowH(ctx, 760, 960, 520, '#ffd23a', 14);
  tag(ctx, 800, 1060, pop(lt, 3.2), 'exaggerated', '#fff', '#555', 40);
  for (let i = 0; i < 3; i++) { const p = (lt * .7 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - p) * .8; line(ctx, sx + 120 + p * 160, 420 + (i - 1) * 60, sx + 180 + p * 160, 420 + (i - 1) * 60, 10, '#ffd23a'); ctx.restore(); }
} });
// J: payoff: the tower breathes with the seasons
SHOTS.push({ start: 40.4, end: 45, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 + lt * .03, r: 0 };
  const season = .5 + .5 * Math.sin(lt * 2.2 - 1.2); // 1 = summer
  applyCam(ctx, cam, .08); drawSky(ctx, mix('#7aa3c8', '#2f9be6', season), mix('#e6eef5', '#cdeefc', season), -600, 2400);
  applyCam(ctx, cam, .2); ctx.save(); ctx.globalAlpha = season; drawSun(ctx, 860, 340, 90, t, 1.2); ctx.restore();
  applyCam(ctx, cam, .45); drawParis(ctx, 1560, t);
  applyCam(ctx, cam, 1); ground(ctx, 1600, mix('#f4f8fc', '#9fd27a', season));
  drawEiffel(ctx, 540, 1600, 1150, { stretch: 1 + .045 * season, heat: .35 * season, face: true });
  snowflakes(ctx, t, 1 - season);
  drawStick(ctx, C(YOU, { x: 170, y: 1840, s: 420, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [.3, -.1], R: [2.4, .3] } })); beret(ctx, 170, 1840, 420);
  drawStick(ctx, C(PAL2, { x: 920, y: 1860, s: 440, flip: -1, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [2.4, .3], R: [.3, -.1] } }));
  tag(ctx, 540, 300, pop(lt, 1.8), season > .5 ? 'SUMMER' : 'WINTER', season > .5 ? '#ffd23a' : '#9fd3f2', INK, 64);
} });
