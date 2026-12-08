// ---------- Kurzgesagt-style flat vector kit: space background, glows, pills, a flat cat ----------
const K = { bg0: '#140c3f', bg1: '#0c0830', bg2: '#26103f', haze: '#3a1f86', blue: '#2f8cff', purple: '#8d7dff', pink: '#ff3d6e', green: '#3cf2a0', yellow: '#ffc93b', night: '#1c1653', ink: '#2a1250' };
const STARS = (() => { const R = rng(77), s = []; for (let i = 0; i < 190; i++) s.push({ x: R() * 1200 - 60, y: R() * 2100 - 90, r: R() < .85 ? 1.2 + R() * 2.4 : 3.2 + R() * 1.6, c: R() < .6 ? '#6f5fd6' : '#d9d2ff', a: .35 + R() * .6, ph: R() * 6, tw: R() < .3, z: .2 + R() * .8 }); return s; })();
const SPARK = (() => { const R = rng(5), s = []; for (let i = 0; i < 16; i++) s.push({ x: R() * 1080, y: R() * 1920, s: 7 + R() * 8, ph: R() * 6, z: .3 + R() * .7 }); return s; })();
function space(ctx, t, px = 0, py = 0, hazeY = .5) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, K.bg0); g.addColorStop(.55, K.bg1); g.addColorStop(1, K.bg2);
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const h = ctx.createRadialGradient(540, H * hazeY, 0, 540, H * hazeY, 1150); h.addColorStop(0, 'rgba(58,31,134,.5)'); h.addColorStop(1, 'rgba(58,31,134,0)');
  ctx.fillStyle = h; ctx.fillRect(-200, -200, W + 400, H + 400);
  for (const s of STARS) { ctx.globalAlpha = s.a * (s.tw ? .55 + .45 * Math.sin(t * 2.3 + s.ph) : 1); circle(ctx, s.x + px * s.z, s.y + py * s.z, s.r); ctx.fillStyle = s.c; ctx.fill(); }
  for (const s of SPARK) { const k = .5 + .5 * Math.sin(t * 1.7 + s.ph); ctx.globalAlpha = .25 + .5 * k; sparkle4(ctx, s.x + px * s.z, s.y + py * s.z, s.s * (.8 + .3 * k), '#b9aaff'); }
  ctx.globalAlpha = 1;
}
function sparkle4(ctx, x, y, s, col) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fillStyle = col; ctx.fill(); }
function glow(ctx, x, y, r, col, a = .5, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, sy); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha *= a; ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
}
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
// rounded label pill; align: 'c' centred on x, 'l' grows left from x, 'r' grows right from x
function pill(ctx, x, y, k, str, bg, fg = '#fff', size = 34, align = 'c') {
  if (k <= 0) return; ctx.save(); ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + size * 1.1, h = size * 1.55;
  const x0 = align === 'c' ? -w / 2 : align === 'l' ? -w : 0, ox = align === 'c' ? 0 : align === 'l' ? w : 0;
  ctx.translate(x + (align === 'l' ? 0 : 0), y); ctx.scale(k, k); ctx.translate(0, 0);
  rrect(ctx, x0, -h / 2, w, h, size * .38); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x0 + w / 2, size * .06); ctx.restore(); void ox;
}
function hero(ctx, x, y, k, str, rot = -.05) {
  if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * k); ctx.scale(k, k); const size = 48;
  ctx.font = `700 ${size}px Poppins`; const w = ctx.measureText(str).width + 150, h = 96;
  rrect(ctx, -w / 2, -h / 2, w, h, 22); ctx.fillStyle = K.pink; ctx.fill();
  circle(ctx, -w / 2 + 52, 0, 28); ctx.fillStyle = K.yellow; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-w / 2 + 39, 1); ctx.lineTo(-w / 2 + 49, 11); ctx.lineTo(-w / 2 + 66, -9); ctx.lineWidth = 7; ctx.strokeStyle = K.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 38, 4); ctx.restore();
}
const popK = (lt, t0, d = .35) => lt < t0 ? 0 : backOut(clamp((lt - t0) / d));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// ---------- the flat cat: side view, nose to the left, origin at mid-spine. f = 0 upside down .. 1 upright per half
const CC = { fur: '#ff9a3c', stripe: '#e0662a', belly: '#ffe3b8', nose: '#ff6f91', eye: '#8dff7a', ink: '#2a1250' };
const flipY = f => { const v = Math.cos(Math.PI * (1 - f)); return Math.sign(v || 1) * Math.max(.5, Math.abs(v)); };
function catLeg(ctx, x, y, ang, len, w, c) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-ang * Math.PI / 180);
  rrect(ctx, -w / 2, -4, w, len, w / 2); ctx.fillStyle = c.fur; ctx.fill();
  ellipse(ctx, -2, len - 4, w * .62, w * .42); ctx.fillStyle = c.belly; ctx.fill(); ctx.restore();
}
function catHead(ctx, c, o = {}) {
  const closed = o.eyesClosed || 0;
  path(ctx, [[-24, -22], [-30, -56], [-4, -34]]); ctx.fillStyle = c.fur; ctx.fill(); path(ctx, [[8, -28], [14, -60], [28, -26]]); ctx.fill();
  path(ctx, [[-22, -30], [-25, -48], [-11, -35]]); ctx.fillStyle = c.nose; ctx.globalAlpha *= .8; ctx.fill(); ctx.globalAlpha /= .8;
  circle(ctx, 0, 0, 38); ctx.fillStyle = c.fur; ctx.fill();
  ctx.strokeStyle = c.stripe; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -36); ctx.quadraticCurveTo(-2, -26, -6, -20); ctx.moveTo(8, -36); ctx.quadraticCurveTo(4, -26, 8, -20); ctx.stroke();
  ellipse(ctx, -20, 12, 20, 15); ctx.fillStyle = c.belly; ctx.fill();
  if (closed > .5) { line(ctx, -23, -4, -9, -4, 4, c.ink); }
  else { ellipse(ctx, -16, -4, 7, 9 * (1 - closed)); ctx.fillStyle = c.eye; ctx.fill(); ellipse(ctx, -16, -4, 2.4, 7 * (1 - closed)); ctx.fillStyle = c.ink; ctx.fill(); }
  path(ctx, [[-36, 6], [-29, 3], [-29, 10]]); ctx.fillStyle = c.nose; ctx.fill();
  ctx.globalAlpha *= .8; line(ctx, -30, 14, -52, 11, 2, '#fff'); line(ctx, -30, 18, -52, 22, 2, '#fff'); ctx.globalAlpha /= .8;
  circle(ctx, 6, 6, 30); ctx.fillStyle = 'rgba(28,22,83,.18)'; ctx.fill();
}
function drawCat(ctx, x, y, s, o = {}) {
  const c = o.mono ? { fur: o.mono, stripe: o.mono, belly: o.mono, nose: o.mono, eye: o.mono, ink: o.mono } : CC;
  const front = o.front ?? 1, rear = o.rear ?? 1, bend = o.bend || 0, tl = o.tail || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flipX || 1), s); ctx.rotate((o.tilt || 0) * Math.PI / 180);
  if (!o.mono && o.halo !== false) glow(ctx, 0, 0, 220, hexA('#ff9a3c', .55), .6, .55);
  const xa = o.xray || 0;
  // rear half
  ctx.save(); ctx.rotate(-bend * Math.PI / 180); ctx.scale(1, flipY(rear)); ctx.globalAlpha *= 1 - .55 * xa;
  ctx.beginPath(); ctx.moveTo(70, -20); ctx.bezierCurveTo(120, -40, 160, -(60 + tl) + (o.tailWave || 0), 150, -(110 + tl)); ctx.lineWidth = 18; ctx.strokeStyle = c.fur; ctx.lineCap = 'round'; ctx.stroke();
  line(ctx, 150, -(95 + tl), 150, -(110 + tl), 18, c.stripe);
  for (const [lx, a] of [[55, o.rl || 0], [75, (o.rl || 0) - 10]]) catLeg(ctx, lx, 20, a, o.rlLen || 62, 20, c);
  ellipse(ctx, 40, 0, 62, 44); ctx.fillStyle = c.fur; ctx.fill();
  if (o.hiR) { ctx.lineWidth = 7; ctx.strokeStyle = hexA(K.pink, o.hiR); ctx.stroke(); }
  ctx.strokeStyle = c.stripe; ctx.lineWidth = 7; for (const sx of [30, 52, 74]) { ctx.beginPath(); ctx.moveTo(sx, -42); ctx.quadraticCurveTo(sx - 6, -28, sx, -16); ctx.stroke(); }
  ellipse(ctx, 36, 26, 44, 14); ctx.fillStyle = c.belly; ctx.fill();
  ctx.restore();
  // front half
  ctx.save(); ctx.rotate(bend * Math.PI / 180); ctx.scale(1, flipY(front)); ctx.globalAlpha *= 1 - .55 * xa;
  for (const [lx, a] of [[-50, o.fl || 0], [-30, (o.fl || 0) + 8]]) catLeg(ctx, lx, 18, a, o.flLen || 60, 18, c);
  ellipse(ctx, -30, 0, 58, 40); ctx.fillStyle = c.fur; ctx.fill();
  if (o.hiF) { ctx.lineWidth = 7; ctx.strokeStyle = hexA(K.blue, o.hiF); ctx.stroke(); }
  ctx.strokeStyle = c.stripe; ctx.lineWidth = 7; for (const sx of [-30, -8]) { ctx.beginPath(); ctx.moveTo(sx, -38); ctx.quadraticCurveTo(sx - 6, -24, sx, -14); ctx.stroke(); }
  ellipse(ctx, -40, 24, 38, 13); ctx.fillStyle = c.belly; ctx.fill();
  const hf = o.head ?? front;
  ctx.save(); ctx.translate(-92, -18); ctx.scale(o.headScale || 1, (o.headScale || 1) * flipY(hf) / flipY(front)); ctx.rotate((o.headTilt || 0) * Math.PI / 180); catHead(ctx, c, o); ctx.restore();
  ctx.restore();
  // x-ray spine: a chain of vertebrae that flexes
  if (xa > 0) {
    ctx.globalAlpha = xa; const n = 15;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), sx = lerp(-95, 110, u), sy = -6 + (o.spineWave || 0) * Math.sin(u * Math.PI * 2 + (o.spinePh || 0));
      glow(ctx, sx, sy, 22, hexA('#8dd8ff', .7), .7); rrect(ctx, sx - 6, sy - 9, 12, 18, 5); ctx.fillStyle = '#eaf7ff'; ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
// curved arrow around a half of the cat (prog 0..1 draws it in)
function spinArrow(ctx, cx, cy, rx, col, prog = 1, dir = 1) {
  if (prog <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.scale(dir, .5);
  const a0 = Math.PI * .85, a1 = a0 + Math.PI * 1.55 * prog;
  ctx.beginPath(); ctx.arc(0, 0, rx, a0, a1); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.setTransform(ctx.getTransform()); ctx.stroke();
  const ex = Math.cos(a1) * rx, ey = Math.sin(a1) * rx, tx = -Math.sin(a1), ty = Math.cos(a1);
  ctx.beginPath(); ctx.moveTo(ex + tx * 26, ey + ty * 26); ctx.lineTo(ex - ty * 18, ey + tx * 18); ctx.lineTo(ex + ty * 18, ey - tx * 18); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function floorLine(ctx, y, k, col = K.green, w = 480) {
  if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; glow(ctx, 540, y, 260, hexA(col, .45), .8, .08);
  rrect(ctx, 540 - w / 2 * k, y - 5, w * k, 10, 5); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function dashedV(ctx, x, y0, y1, col = K.purple, a = .6) { ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([6, 14]); line(ctx, x, y0, x, y1, 3, col); ctx.restore(); }
