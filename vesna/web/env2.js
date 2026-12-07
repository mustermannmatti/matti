// ---------- props for the Vesna reel ----------
const SNOW = '#f4f8fc', SNOW_SH = '#cfe0f0', PINE = '#2f7a4a', PINE_D = '#225c37';

// side view airliner (twin rear engines, T-tail). Nose points +x. s = length/1000.
// split: 0..1 how far the two halves have separated; spin: rotation of the rear half
function drawPlane(ctx, x, y, s, o = {}) {
  const split = o.split || 0, sx = 120; // split line (plane coords)
  const body = (c) => { rrect(c, -480, -60, 960, 120, 60); };
  const part = (front) => {
    ctx.save();
    ctx.beginPath(); front ? ctx.rect(sx, -400, 900, 800) : ctx.rect(-900, -400, 900 + sx, 800); ctx.clip();
    // wing (behind)
    path(ctx, [[60, 20], [-120, 20], [-230, 150], [-170, 150]]); fillStroke(ctx, '#c9d2dc', 7);
    // tail fin
    path(ctx, [[-330, -50], [-470, -50], [-520, -250], [-450, -250]]); fillStroke(ctx, '#e8ecf0', 7);
    rrect(ctx, -560, -265, 180, 26, 12); fillStroke(ctx, '#e8ecf0', 7);
    body(ctx); fillStroke(ctx, '#f7f9fb', 8);
    ctx.save(); body(ctx); ctx.clip();
    ctx.fillStyle = '#2f63c9'; ctx.fillRect(-500, 8, 1000, 22); ctx.fillStyle = '#e0392f'; ctx.fillRect(-500, 30, 1000, 10);
    ctx.fillStyle = 'rgba(30,40,70,.12)'; ctx.fillRect(-500, 25, 1000, 60);
    ctx.restore();
    // nose cockpit + windows
    path(ctx, [[400, -30], [455, -30], [470, -8], [410, -8]]); fillStroke(ctx, '#3b4a66', 5);
    for (let i = 0; i < 13; i++) { rrect(ctx, 330 - i * 52, -28, 22, 26, 9); fillStroke(ctx, '#3b4a66', 4); }
    // rear engines
    rrect(ctx, -420, -110, 170, 56, 28); fillStroke(ctx, '#d6dce3', 7);
    rrect(ctx, -420, -100, 30, 36, 10); ctx.fillStyle = INK; ctx.fill();
    if (split > 0) { // jagged torn edge
      const R = rng(front ? 3 : 4); const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([sx + (R() - .5) * 30, -62 + i * 15.5]);
      ctx.beginPath(); ctx.moveTo(...pts[0]); pts.forEach(p => ctx.lineTo(...p)); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
    }
    ctx.restore();
  };
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip || 1), s);
  ctx.save(); ctx.translate(-split * 120, split * 90); ctx.rotate(-split * .5); part(false); ctx.restore();
  ctx.save(); ctx.translate(split * 140, split * 160); ctx.rotate(split * .35); part(true); ctx.restore();
  ctx.restore();
}

// cut-away chunk of fuselage: a short tube seen from the side with the near wall removed.
// returns nothing; caller draws people inside between drawFuselageBack and drawFuselageFront
function fuselageShape(ctx, w, h) {
  const R = rng(9); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  for (let i = 1; i <= 6; i++) ctx.lineTo(w / 2 + (R() - .5) * 50, -h / 2 + i * h / 6);
  ctx.lineTo(-w / 2, h / 2);
  for (let i = 5; i >= 0; i--) ctx.lineTo(-w / 2 + (R() - .5) * 50, -h / 2 + i * h / 6);
  ctx.closePath();
}
function drawFuselageBack(ctx, x, y, s, rot) {
  const w = 760, h = 520;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  fuselageShape(ctx, w, h); fillStroke(ctx, '#f7f9fb', 12);
  ctx.save(); fuselageShape(ctx, w, h); ctx.clip();
  ctx.fillStyle = '#e9dcc6'; ctx.fillRect(-w, -h / 2 + 30, w * 2, h - 60);            // inner wall
  ctx.fillStyle = '#8a8f9c'; ctx.fillRect(-w, h / 2 - 90, w * 2, 60);                 // floor
  for (let i = 0; i < 4; i++) { rrect(ctx, -300 + i * 170, -140, 60, 70, 24); fillStroke(ctx, '#9fd3f2', 6); }   // windows
  for (let i = 0; i < 3; i++) { rrect(ctx, -330 + i * 230, -20, 110, 160, 22); fillStroke(ctx, '#c8433a', 6); rrect(ctx, -340 + i * 230, 90, 150, 50, 16); fillStroke(ctx, '#a8362f', 6); } // seats
  ctx.fillStyle = 'rgba(30,20,50,.18)'; ctx.fillRect(-w, -h / 2, w * 2, 40);
  ctx.restore();
  ctx.restore();
}
function drawFuselageFront(ctx, x, y, s, rot) {
  const w = 760, h = 520;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // rim of the outer skin (top and bottom lips)
  rrect(ctx, -w / 2, -h / 2 - 10, w, 44, 20); fillStroke(ctx, '#f7f9fb', 10);
  ctx.fillStyle = '#2f63c9'; ctx.fillRect(-w / 2 + 10, h / 2 - 40, w - 20, 18);
  rrect(ctx, -w / 2, h / 2 - 34, w, 44, 20); fillStroke(ctx, '#f7f9fb', 10);
  ctx.restore();
}

function drawPine(ctx, x, y, s, bend = 0, snowy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -14, -60, 28, 70, 6); fillStroke(ctx, '#6b4a2e', 6);
  for (let i = 0; i < 4; i++) {
    const yy = -60 - i * 70, wv = 150 - i * 30, b = bend * (i + 1) * 12;
    path(ctx, [[-wv + b * .5, yy], [wv + b * .5, yy], [b, yy - 120]]); fillStroke(ctx, i % 2 ? PINE : PINE_D, 7);
    if (snowy) { ctx.beginPath(); ctx.moveTo(-wv * .45 + b * .7, yy - 70); ctx.quadraticCurveTo(b, yy - 135, wv * .45 + b * .7, yy - 70); ctx.quadraticCurveTo(b * .85, yy - 50, -wv * .45 + b * .7, yy - 70); fillStroke(ctx, SNOW, 5); }
  }
  ctx.restore();
}
// snowy mountainside going down to the right. ground y at x: y0 + (x - 0) * slope
function drawSlope(ctx, y0, slope, t) {
  const g = ctx.createLinearGradient(0, y0 - 400, 0, y0 + 1400); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d4e4f3');
  path(ctx, [[-800, y0 - 800 * slope], [1900, y0 + 1900 * slope], [1900, 4000], [-800, 4000]]); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-800, y0 - 800 * slope); ctx.lineTo(1900, y0 + 1900 * slope); ctx.stroke();
  for (let i = 0; i < 9; i++) { const x = -200 + i * 150; ellipse(ctx, x, y0 + x * slope + 60 + (i % 3) * 40, 60, 10, Math.atan(slope)); ctx.fillStyle = SNOW_SH; ctx.fill(); }
}
function drawMountains(ctx, base) {
  path(ctx, [[-400, base], [-50, base - 520], [250, base - 200], [560, base - 640], [900, base - 260], [1200, base - 480], [1500, base]]);
  fillStroke(ctx, '#9db6d3', 8);
  path(ctx, [[-50, base - 520], [-130, base - 410], [-20, base - 430], [40, base - 390], [80, base - 450]]); fillStroke(ctx, SNOW, 6);
  path(ctx, [[560, base - 640], [470, base - 520], [560, base - 540], [620, base - 500], [660, base - 560]]); fillStroke(ctx, SNOW, 6);
  path(ctx, [[1200, base - 480], [1120, base - 380], [1200, base - 400], [1260, base - 370]]); fillStroke(ctx, SNOW, 6);
}
function snowfall(ctx, t, a = 1, seed = 4) {
  const R = rng(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = '#fff';
  for (let i = 0; i < 90; i++) { const x = (R() * 1300 + Math.sin(t + i) * 30 + t * 20) % 1180 - 50, y = (R() * 2000 + t * (60 + R() * 60)) % 2000 - 40; circle(ctx, x, y, 4 + R() * 6); ctx.fill(); }
  ctx.restore();
}
// clouds rushing upward (falling); speed px/s
function fallClouds(ctx, t, speed, seed = 1) {
  const R = rng(seed);
  for (let i = 0; i < 7; i++) {
    const x = R() * 1300 - 100, s = 70 + R() * 120, y0 = R() * 2600;
    const y = ((y0 - t * speed * (s / 120)) % 2600 + 2600) % 2600 - 350;
    drawCloud(ctx, x, y, s, i + seed * 7, .95);
  }
}
function speedLines(ctx, t, a = 1, up = true, seed = 2) {
  const R = rng(seed); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = R() * 1080, L = 120 + R() * 260, y = ((R() * 2400 - t * 2600 * (up ? 1 : -1)) % 2400 + 2400) % 2400 - 200; ctx.lineWidth = 4 + R() * 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + L); ctx.stroke(); }
  ctx.restore();
}
// flight attendant extras: hair bun behind, pillbox cap on top (draw bun before, cap after drawStick)
function headPos(x, y, s, lean = 0) { const hy = -.765 * s; return [x - Math.sin(lean) * hy, y + hy * Math.cos(lean)]; }
function vesnaBun(ctx, x, y, s, lean = 0) { const [hx, hy] = headPos(x, y, s, lean); circle(ctx, hx - .17 * s, hy - .06 * s, .07 * s); fillStroke(ctx, '#3a2418', .017 * s); }
function vesnaCap(ctx, x, y, s, lean = 0, tilt = 0) {
  const [hx, hy] = headPos(x, y, s, lean); ctx.save(); ctx.translate(hx, hy); ctx.rotate(lean + tilt); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, .195, Math.PI * 1.12, Math.PI * 1.88); ctx.quadraticCurveTo(0, -.1, -.172, -.09); ctx.fillStyle = '#3a2418'; ctx.fill(); // hair fringe
  rrect(ctx, -.1, -.255, .2, .07, .025); fillStroke(ctx, '#2a3f8f', .016); ctx.fillStyle = '#e8c04a'; circle(ctx, 0, -.22, .015); ctx.fill();
  ctx.restore();
}
function doctorMirror(ctx, x, y, s, lean = 0) {
  const [hx, hy] = headPos(x, y, s, lean); ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, .2, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = .02; ctx.strokeStyle = '#555'; ctx.stroke();
  circle(ctx, .05, -.15, .055); fillStroke(ctx, '#e6eef5', .014); circle(ctx, .05, -.15, .02); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
function flatCap(ctx, x, y, s, col = '#6b5a45') {
  const [hx, hy] = headPos(x, y, s); ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-.2, -.06); ctx.quadraticCurveTo(-.15, -.24, .05, -.22); ctx.quadraticCurveTo(.2, -.2, .27, -.08); ctx.quadraticCurveTo(.05, -.1, -.2, -.06); fillStroke(ctx, col, .016);
  ctx.restore();
}
function fedora(ctx, x, y, s, col = '#4a4038') {
  const [hx, hy] = headPos(x, y, s); ctx.save(); ctx.translate(hx, hy); ctx.scale(s, s);
  rrect(ctx, -.29, -.15, .58, .05, .02); fillStroke(ctx, col, .016);
  ctx.beginPath(); ctx.moveTo(-.16, -.14); ctx.quadraticCurveTo(-.17, -.33, 0, -.3); ctx.quadraticCurveTo(.17, -.33, .16, -.14); ctx.closePath(); fillStroke(ctx, col, .016);
  ctx.fillStyle = '#c9b48a'; ctx.fillRect(-.16, -.18, .32, .035);
  rrect(ctx, .07, -.24, .09, .06, .01); fillStroke(ctx, '#fff', .01); text(ctx, 'PRESS', .115, -.21, .022, INK, INK, 0);
  ctx.restore();
}
function heart(ctx, x, y, r, fill = '#e0392f') {
  ctx.beginPath(); ctx.moveTo(x, y + r * .9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * .1, x - r * .9, y - r * 1.3, x, y - r * .45);
  ctx.bezierCurveTo(x + r * .9, y - r * 1.3, x + r * 1.6, y - r * .1, x, y + r * .9); fillStroke(ctx, fill, r * .1);
  ellipse(ctx, x - r * .45, y - r * .55, r * .2, r * .12, -.6); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
}
function shieldShape(ctx, x, y, r, fill = '#3fa35b', a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r * .9, y - r * .8, x + r * .85, y - r * .55);
  ctx.quadraticCurveTo(x + r * .8, y + r * .5, x, y + r); ctx.quadraticCurveTo(x - r * .8, y + r * .5, x - r * .85, y - r * .55); ctx.quadraticCurveTo(x - r * .9, y - r * .8, x, y - r);
  ctx.lineWidth = r * .09; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = fill; ctx.globalAlpha = a * .35; ctx.fill(); ctx.restore();
}
function gauge(ctx, x, y, r, val, label = 'BLOOD PRESSURE') {
  ctx.save(); ctx.translate(x, y);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#fff', r * .06);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, r * .78, Math.PI * (.8 + i * .47), Math.PI * (.8 + (i + 1) * .47)); ctx.lineWidth = r * .14; ctx.strokeStyle = ['#2f63c9', '#3fa35b', '#e0392f'][i]; ctx.stroke(); }
  const a = Math.PI * (.8 + val * 1.4); line(ctx, 0, 0, Math.cos(a) * r * .7, Math.sin(a) * r * .7, r * .07);
  circle(ctx, 0, 0, r * .09); ctx.fillStyle = INK; ctx.fill();
  text(ctx, 'LOW', -r * .45, r * .55, r * .2, '#2f63c9', INK, 0);
  text(ctx, label, 0, r + r * .3, r * .17, '#fff', INK, r * .06);
  ctx.restore();
}
function bed(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -380, -40, 40, 260, 10); fillStroke(ctx, '#c7ced6', 7);
  rrect(ctx, 340, 20, 40, 200, 10); fillStroke(ctx, '#c7ced6', 7);
  rrect(ctx, -360, -20, 720, 90, 20); fillStroke(ctx, '#ffffff', 7);
  rrect(ctx, -340, -60, 160, 60, 30); fillStroke(ctx, '#f2f5f8', 6);
  ctx.restore();
}
function plaque(ctx, x, y, s, lines) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -300, -200, 600, 400, 40); fillStroke(ctx, '#7a4b2a', 12);
  rrect(ctx, -260, -160, 520, 320, 24); fillStroke(ctx, '#f2c230', 10);
  ctx.save(); rrect(ctx, -260, -160, 520, 320, 24); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-260, -160); ctx.lineTo(-60, -160); ctx.lineTo(-260, 120); ctx.closePath(); ctx.fill(); ctx.restore();
  text(ctx, lines[0], 0, -70, 64, '#5a3a10', INK, 0); text(ctx, lines[1], 0, 30, 110, '#5a3a10', INK, 0); text(ctx, lines[2], 0, 115, 46, '#5a3a10', INK, 0);
  ctx.restore();
}
function newspaper(ctx, x, y, s, rot, head, sub) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -320, -420, 640, 840, 12); fillStroke(ctx, '#f3efe4', 10);
  text(ctx, 'THE DAILY', 0, -350, 56, INK, INK, 0, 'Lora', 700);
  line(ctx, -280, -310, 280, -310, 6);
  text(ctx, head, 0, -220, 96, INK, INK, 0, 'Poppins', 700); text(ctx, sub, 0, -120, 50, '#555', INK, 0, 'Poppins', 700);
  rrect(ctx, -280, -60, 300, 220, 8); fillStroke(ctx, '#cfd6de', 6); drawPlane(ctx, -130, 50, .25, { split: .6 });
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#c9c2b2'; ctx.fillRect(50, -50 + i * 28, 230, 12); ctx.fillRect(-280, 190 + i * 22, 560 - (i % 3) * 60, 10); }
  ctx.restore();
}
function clover(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  line(ctx, 0, 0, r * .4, r * 1.3, r * .14, '#2f7a4a');
  for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2 + Math.PI / 4); heart(ctx, 0, -r * .55, r * .55, '#3fa35b'); ctx.restore(); }
  ctx.restore();
}
