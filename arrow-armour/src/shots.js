import * as THREE from 'three';
import { makeHuman, standArmor } from './human.js';
import { sword, arrow, bow, stand, glowSprite, sparks, rippleOverlay } from './props.js';
import { materials } from './materials.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 30.82;

// [start, text, end?]
export const CAPTIONS = [
  [0.16, 'If you shot'], [0.64, 'an arrow'], [1.2, 'at ancient armor'], [2.56, 'most people think'],
  [3.44, 'it would go'], [3.84, 'right through'], [4.64, 'But armor'], [5.28, 'was built'], [5.68, 'to stop'],
  [6.24, 'exactly that'], [7.12, 'Greek soldiers'], [7.84, 'wore'], [8.08, 'a linothorax'], [9.36, 'made of glued'],
  [10.24, 'layers of linen'], [11.36, 'and modern tests'], [12.32, 'show it could'], [12.88, 'stop arrows'],
  [13.84, 'Chain mail'], [14.64, 'could be pierced'], [15.2, 'by narrow'], [15.68, 'bodkin points'],
  [17.12, 'but the thick'], [17.68, 'padded jacket'], [18.64, 'underneath'], [19.36, 'usually'], [19.84, 'caught them'],
  [20.56, 'And steel plate'], [21.44, 'was even better'], [22.56, 'because its'], [23.04, 'curved surface'],
  [23.92, 'made arrows'], [24.64, 'glance right off'], [25.68, 'So archers'], [26.32, 'stopped aiming'],
  [27.04, 'at the armor'], [27.92, 'and shot at'], [28.48, 'the horses'], [29.04, 'and the gaps'], [29.76, 'instead', 30.62],
];
// [fadeInStart, fullStart, fullEnd, fadeOutEnd] to black, on the "But" turn
export const FADES = [[4.42, 4.56, 4.64, 4.8]];

function surfaceHit(scene, target, from, to) {
  scene.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(from, to.clone().sub(from).normalize(), 0, 10);
  const hits = rc.intersectObject(target, false);
  if (!hits.length) return { point: to.clone(), normal: from.clone().sub(to).normalize() };
  const n = hits[0].face.normal.clone().transformDirection(target.matrixWorld);
  if (n.dot(from.clone().sub(to)) < 0) n.negate();
  return { point: hits[0].point, normal: n };
}
function idle(t, k = 1) { return Math.sin(t * 1.6) * 0.012 * k; }
const STAND = {
  lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0],
  lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07],
};
function standPose(h, t, extra = {}) {
  const p = { ...STAND, ...extra };
  p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  h.setPose(p);
}
function handsOnHips(h) {
  for (const [s, k] of [[1, 'l'], [-1, 'r']]) {
    h.root.updateMatrixWorld(true);
    const T = h.root.localToWorld(V(s * 0.21, 0.98, 0.03));
    const P = h.root.localToWorld(V(s * 0.75, 1.15, -0.25));
    const hint = h.root.localToWorld(V(-s, 0, 0)).sub(h.root.getWorldPosition(V(0, 0, 0)));
    ikArm(h, k, T, P, hint);
  }
}
const PROUD = { lHip: [0, 0, 0.12], rHip: [0, 0, -0.12], lAn: [0, 0, -0.12], rAn: [0, 0, 0.12] };
function aimArrow(arw, tip, dir) { arw.position.copy(tip); arw.quaternion.setFromUnitVectors(V(0, 0, 1), dir); }

// archer with a bow in the left hand and the right hand on the string. Returns { nock, tipDir }
function makeArcher(scene) {
  const ar = makeHuman('archer'); scene.add(ar.root);
  const bw = bow(); ar.j.lWr.add(bw); bw.position.set(0, -0.065, 0); bw.rotation.set(Math.PI / 2, 0, 0.12);
  const arw = arrow(); scene.add(arw);
  function pose(draw, { pitch = 0, twist = 0, relT = -1 } = {}) {
    ar.setPose({
      lHip: [0.05, 0, 0.12], rHip: [-0.05, 0, -0.1], lKn: [0.05, 0, 0], rKn: [0.05, 0, 0],
      spine: [pitch * 0.5, -0.15 + twist, 0], chest: [pitch * 0.5, -0.35, -0.04], neck: [0.05 - pitch * 0.3, 0.4, 0], head: [0.1, 0.12, 0.05],
      lSh: [-1.48, 0, 0.12], lEl: [-0.08, 0, 0], drop: -0.02,
    });
    bw.update(draw);
    ar.root.updateMatrixWorld(true);
    const nock = bw.localToWorld(bw.nock.clone());
    const handT = relT < 0 ? nock.clone() : nock.clone().add(V(0.05, 0.02, 0.12).applyQuaternion(ar.root.quaternion).multiplyScalar(Math.min(1, relT * 3)));
    ikArm(ar, 'r', handT.add(V(0, -0.02, 0)), ar.root.localToWorld(V(-0.4, 1.45, -0.6)), V(0, 0, -1).applyQuaternion(ar.root.quaternion));
    const tip = bw.localToWorld(V(0, 0.035, 0.16));
    const dir = tip.clone().sub(nock).normalize();
    return { nock, dir };
  }
  return { ar, bw, arw, pose };
}

// ============ SHOT 1: archer draws and looses at a man in plate ============
function shot1({ makeStage }) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-3, 6, 3] });
  const man = makeHuman('plate'); man.root.position.set(0.1, 0, -0.4); scene.add(man.root);
  const aDir = V(0.371, 0, -0.928);
  const A = makeArcher(scene);
  A.ar.root.position.set(0.1 - aDir.x * 5.2, 0, -0.4 - aDir.z * 5.2);
  A.ar.root.rotation.y = Math.atan2(aDir.x, aDir.z) - 0.25;
  const AP = A.ar.root.position;
  const c = cam(52);
  const TR = 1.7;
  const chestTarget = V(0.18, 1.42, -0.2);
  const drawAt = t => easeInOut(range(t, 0.05, 1.3));
  // where the arrow leaves the bow (worked out once, so any frame can be rendered on its own)
  const rel = A.pose(drawAt(TR));
  const relPos = rel.nock.clone().addScaledVector(rel.dir, 0.78);
  const relDir = chestTarget.clone().sub(relPos).normalize();
  return {
    scene, camera: c,
    update(t) {
      standPose(man, t + 1);
      const draw = t < TR ? drawAt(t) : Math.max(0, 1 - (t - TR) / 0.06);
      const { nock, dir } = A.pose(draw, { relT: t < TR ? -1 : t - TR });
      if (t < TR) aimArrow(A.arw, nock.clone().addScaledVector(dir, 0.78), dir);
      else {
        const p = relPos.clone().addScaledVector(relDir, (t - TR) * 22);
        if (p.distanceTo(relPos) > chestTarget.distanceTo(relPos)) p.copy(chestTarget);
        aimArrow(A.arw, p, relDir);
      }
      const k = easeInOut(range(t, 0, 2.5));
      const pan = smooth(range(t, TR - 0.1, TR + 0.7));
      const cp = [AP.x + lerp(0.38, 0.5, k) + 0.25 * pan, 1.38, AP.z + lerp(1.65, 1.4, k)];
      const yaw = lerp(0.03, 0.2, pan);
      place(c, cp, [cp[0] + Math.sin(yaw) * 3, lerp(1.22, 1.15, pan), cp[2] - Math.cos(yaw) * 3]);
      return { dof: { focus: lerp(1.6, 5.6, pan), aperture: 0.0022, maxblur: 0.007 } };
    },
  };
}

// ============ SHOT 2: slow-motion ride behind the arrow, toward his chest ============
function shot2({ makeStage }) {
  const scene = makeStage({ shadowSize: 3 });
  const man = makeHuman('plate'); scene.add(man.root);
  standPose(man, 0, { neck: [0.05, 0.2, 0], head: [0, 0.1, 0] });
  const aim = V(0.06, 1.33, 0.0), from = V(1.3, 1.45, 6.5);
  const dir = aim.clone().sub(from).normalize();
  const side = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize();
  const arw = arrow(); scene.add(arw);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      standPose(man, t, { neck: [0.05, 0.2 - 0.25 * smooth(range(t, 0.6, 1.6)), 0], head: [0, 0.1, 0] });
      man.setMouth(0.35 * smooth(range(t, 1.2, 1.8)));
      const d = lerp(3.6, 1.15, t / 2.1);           // distance left to the chest
      const tip = aim.clone().addScaledVector(dir, -d);
      const spin = t * 2.2;
      arw.position.copy(tip); arw.quaternion.setFromUnitVectors(V(0, 0, 1), dir);
      arw.rotateZ(spin);
      const s = shake(t, 0.5, 2);
      const cp = tip.clone().addScaledVector(dir, -0.62).addScaledVector(side, 0.07).add(V(0, 0.07, 0));
      const look = tip.clone().addScaledVector(dir, 0.6);
      place(c, [cp.x + s[0], cp.y + s[1], cp.z], [look.x, look.y, look.z]);
      return { dof: { focus: lerp(0.65, 1.7, smooth(range(t, 0.6, 1.9))), aperture: 0.01, maxblur: 0.012 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 3: three armours on stands: linen, mail, plate ============
function shot3({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-2, 6, 5] });
  const items = [['linen', -1.0], ['mail', 0], ['plate', 1.0]];
  for (const [kind, x] of items) {
    const st = stand(); st.position.set(x, 0, 0); scene.add(st);
    const a = standArmor(kind); a.group.position.y = 0.93; st.add(a.group);
  }
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const k = easeInOut(range(t, 0, 2.6));
      place(c, [lerp(-1.5, -0.1, k), lerp(1.45, 1.4, k), lerp(1.55, 4.9, k)], [lerp(-0.95, 0.0, k), lerp(1.25, 1.12, k), 0]);
      return { dof: { focus: lerp(1.6, 4.9, k), aperture: 0.002, maxblur: 0.006 } };
    },
  };
}

// ============ SHOT 4: a Greek soldier in a linothorax, hands on hips ============
function shot4({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-2, 6, 5] });
  const man = makeHuman('linen'); scene.add(man.root);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      man.setPose({ ...STAND, ...PROUD, chest: [idle(t) - 0.04, 0, 0], neck: [-0.08, 0.15 - 0.2 * smooth(range(t, 1.2, 2.2)), 0], head: [-0.05, 0, 0] });
      handsOnHips(man);
      man.setMouth(0.12);
      const k = easeInOut(range(t, 0, 3.0));
      place(c, [lerp(0.55, 0.18, k), lerp(1.2, 1.38, k), lerp(3.0, 1.35, k)], [0.02, lerp(1.15, 1.32, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 1.3, 0.1)), aperture: 0.003, maxblur: 0.008 } };
    },
  };
}

// shared: an arrow strikes a torso. opts: kind, depth (final), sparkColor, ...
function impactShot(makeStage, outfit, { from, aim, TH, speed, depth, sparkColor, sparkN, ripple, react, camFn, deflect = false, shadowSize = 2 }) {
  const scene = makeStage({ shadowSize });
  const man = makeHuman(outfit); scene.add(man.root);
  standPose(man, 0);
  const hit = surfaceHit(scene, man.armor.plate, from, aim);
  const dir = aim.clone().sub(from).normalize();
  const arw = arrow(); scene.add(arw);
  const rp = rippleOverlay(man.armor.plate);
  const sp = sparks(sparkN, { speed: 0.9, spread: 1.3, gravity: -4, life: 0.45, size: 0.01, seed: 41, dir: hit.normal, color: sparkColor });
  sp.position.copy(hit.point); scene.add(sp);
  const flash = glowSprite(0xffc080, 0.05); flash.position.copy(hit.point).addScaledVector(hit.normal, 0.01); scene.add(flash);
  // glance: mirror the direction about the surface, then keep most of the along-surface motion
  const refl = dir.clone().sub(hit.normal.clone().multiplyScalar(2 * dir.dot(hit.normal)));
  const out = refl.clone().addScaledVector(hit.normal, -0.45 * refl.dot(hit.normal)).normalize();
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const it = t - TH;
      react(man, t, it);
      if (it < 0) {
        aimArrow(arw, hit.point.clone().addScaledVector(dir, it * speed), dir);
      } else if (!deflect) {
        const dd = easeOut(range(it, 0, 0.35)) * depth;
        const wob = Math.sin(it * 38) * 0.06 * Math.exp(-it * 5);
        aimArrow(arw, hit.point.clone().addScaledVector(dir, dd), dir.clone().add(V(wob, wob * 0.6, 0)).normalize());
      } else {
        // bounces off, tumbling
        const p = hit.point.clone().addScaledVector(out, it * speed * 0.55).add(V(0, -0.6 * it * it, 0));
        arw.position.copy(p);
        arw.quaternion.setFromUnitVectors(V(0, 0, 1), dir.clone().lerp(out, smooth(range(it, 0, 0.25))).normalize());
        arw.rotateX(it * 5.5); arw.rotateY(it * 2);
      }
      sp.update(it);
      const f = it > 0 ? Math.exp(-it * 7) : 0;
      flash.material.opacity = f; flash.scale.setScalar(0.02 + 0.08 * f);
      const u = rp.material.uniforms;
      u.uCenter.value.copy(man.armor.plate.worldToLocal(hit.point.clone()));
      ripple(u, it, t);
      const r = camFn(c, t, it, hit) || {};
      return { bloom: 0.5, ...r };
    },
  };
}
const RIPPLE_SPREAD = (radius, fadeAt) => (u, it, t) => {
  u.uAmp.value = it > 0 ? Math.min(1, it * 6) * (1 - 0.5 * smooth(range(it, fadeAt, fadeAt + 1.2))) : 0;
  u.uRadius.value = it > 0 ? 0.03 + easeOut(range(it, 0, 1.8)) * radius : 0;
  u.uRings.value = 260; u.uSpot.value = 0.035; u.uSpotAmp.value = 0.9; u.uTime.value = t;
};

// ============ SHOT 5: arrow hits the linothorax and stops ============
function shot5({ makeStage }) {
  const TH = 0.75;
  return impactShot(makeStage, 'linen', {
    from: V(1.1, 1.3, 2.6), aim: V(0.06, 1.3, 0.0), TH, speed: 2.4, depth: 0.012,
    sparkColor: [0.32, 0.29, 0.22], sparkN: 50, ripple: RIPPLE_SPREAD(0.22, 1.6),
    react(man, t, it) {
      const push = it > 0 ? Math.sin(Math.min(it, 0.5) / 0.5 * Math.PI) : 0;
      const look = smooth(range(it, 0.5, 1.2));
      const relief = smooth(range(it, 1.6, 2.4));
      standPose(man, t, {
        spine: [-0.06 * push, 0, 0], chest: [-0.06 * push, 0.06 * push, 0],
        neck: [0.35 * look - 0.15 * relief, 0.1 * look, 0], head: [0.2 * look - 0.15 * relief, 0, 0.08 * relief],
      });
      man.setMouth(0.45 * push + 0.2 * relief);
    },
    camFn(c, t, it, hit) {
      const k = easeInOut(range(t, 0, 3.6));
      const s = shake(t, it > 0 ? 2.5 * Math.exp(-it * 3) + 0.5 : 0.5, 5);
      place(c, [lerp(-0.6, -0.42, k) + s[0], lerp(1.5, 1.52, k) + s[1], lerp(1.2, 0.98, k)], [0.06, lerp(1.36, 1.42, k), 0]);
      return { dof: { focus: c.position.distanceTo(hit.point), aperture: 0.005, maxblur: 0.01 } };
    },
  });
}

// ============ SHOT 6: a bodkin point punches into chain mail ============
function shot6({ makeStage }) {
  const TH = 0.7;
  return impactShot(makeStage, 'chainmail', {
    from: V(-1.0, 1.32, 2.6), aim: V(0.02, 1.27, 0.0), TH, speed: 2.4, depth: 0.045,
    sparkColor: [1, 0.55, 0.2], sparkN: 70, ripple: RIPPLE_SPREAD(0.08, 1.2),
    react(man, t, it) {
      const pain = smooth(range(it, 0.1, 0.6));
      standPose(man, t, {
        spine: [-0.08 * pain, 0, 0], chest: [-0.1 * pain, -0.12 * pain, 0],
        neck: [0.25 * pain, -0.1 * pain, 0], head: [0.15 * pain, 0, 0],
        rSh: [0.05 - 0.3 * pain, 0, -0.25 - 0.15 * pain],
      });
      man.setMouth(0.55 * pain);
    },
    camFn(c, t, it, hit) {
      const k = easeInOut(range(t, 0, 3.3));
      const s = shake(t, it > 0 ? 2.5 * Math.exp(-it * 3) + 0.5 : 0.5, 6);
      const p = hit.point;
      place(c, [p.x + lerp(0.5, 0.26, k) + s[0], p.y + lerp(0.22, 0.12, k) + s[1], p.z + lerp(0.95, 0.5, k)], [p.x - 0.02, p.y + lerp(0.12, 0.04, k), p.z]);
      return { dof: { focus: c.position.distanceTo(p), aperture: 0.008, maxblur: 0.012 } };
    },
  });
}

// ============ SHOT 7: cut-away: mail, padded jacket, skin. The point stops in the padding ============
function quilted() {
  const M = materials();
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.07), M.linen); pad.position.z = 0.035; g.add(pad);
  const seam = new THREE.MeshStandardMaterial({ color: 0x9c8a66, roughness: 0.9 });
  for (let i = -2; i <= 2; i++) {
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.6, 0.004), seam); v.position.set(i * 0.11, 0, 0.071); g.add(v);
  }
  // quilt lines visible on the cut side
  for (let i = 0; i < 5; i++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.6, 0.002), seam); l.position.set(0.301, 0, 0.012 + i * 0.012); g.add(l);
  }
  g.pad = pad;
  return g;
}
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 2, sunDir: [3, 6, 5] });
  const M = materials();
  const blk = new THREE.Group(); blk.position.set(0, 1.25, 0); scene.add(blk);
  const skin = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.12), M.skin); skin.position.z = -0.06; blk.add(skin);
  const q = quilted(); blk.add(q);
  const mailMat = M.chainmail.clone(); mailMat.map = M._cmTex.color.clone(); mailMat.map.repeat.set(5, 5); mailMat.map.needsUpdate = true;
  const mail = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.008), mailMat); mail.position.z = 0.074; blk.add(mail);
  blk.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  const rp = rippleOverlay(q.pad);
  const dir = V(0, -0.04, -1).normalize();
  const hitP = V(0.304, 1.27, 0.078);
  const arw = arrow(); scene.add(arw);
  const sp = sparks(60, { speed: 0.7, spread: 1.2, gravity: -3, life: 0.5, size: 0.009, seed: 7, dir: V(0.2, 0.3, 1), color: [1, 0.55, 0.2] });
  sp.position.copy(hitP); scene.add(sp);
  const fluff = sparks(40, { speed: 0.15, spread: 1.5, gravity: -0.2, life: 1.2, size: 0.006, seed: 8, dir: V(0.3, 0.4, 1), color: [0.3, 0.28, 0.22] });
  fluff.position.copy(hitP).add(V(0, 0, -0.008)); scene.add(fluff);
  const c = cam(32);
  const TH = 0.8;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TH;
      // depth below the mail surface: fast through the rings, then dragged to a stop in the padding
      const d = it < 0 ? it * 2.2 : 0.012 + 0.05 * easeOut(range(it, 0, 1.4));
      const wob = it > 0 ? Math.sin(it * 30) * 0.025 * Math.exp(-it * 4) : 0;
      aimArrow(arw, hitP.clone().addScaledVector(dir, d), dir.clone().add(V(wob, 0, 0)).normalize());
      sp.update(it); fluff.update(it - 0.15);
      const u = rp.material.uniforms;
      u.uCenter.value.copy(q.pad.worldToLocal(hitP.clone().addScaledVector(dir, 0.01)));
      u.uAmp.value = it > 0 ? Math.min(1, it * 4) * (1 - 0.4 * smooth(range(it, 1.8, 3))) : 0;
      u.uRadius.value = it > 0 ? 0.03 + easeOut(range(it, 0, 2)) * 0.2 : 0;
      u.uRings.value = 220; u.uSpot.value = 0.03; u.uSpotAmp.value = 0.8; u.uTime.value = t;
      const k = easeInOut(range(t, 0, 3.4));
      const s = shake(t, it > 0 ? 1.5 * Math.exp(-it * 3) + 0.4 : 0.4, 9);
      place(c, [lerp(1.05, 0.82, k) + s[0], lerp(1.4, 1.33, k) + s[1], lerp(0.55, 0.32, k)], [0.22, 1.25, lerp(0.05, 0.02, k)]);
      return { dof: { focus: c.position.distanceTo(hitP), aperture: 0.005, maxblur: 0.01 }, bloom: 0.45 };
    },
  };
}

// ============ SHOT 8: plate armour, the curved breastplate catching the light ============
function shot8({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-3, 6, 4] });
  const man = makeHuman('plate'); scene.add(man.root);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      man.setPose({ ...STAND, ...PROUD, chest: [idle(t) - 0.03, 0, 0], neck: [-0.05, 0.1, 0], head: [-0.03, 0, 0] });
      handsOnHips(man);
      man.setMouth(0.1);
      const k = easeInOut(range(t, 0, 3.0));
      const ang = lerp(0.75, -0.35, k), R = lerp(1.7, 1.3, k);
      place(c, [Math.sin(ang) * R, lerp(1.55, 1.45, k), Math.cos(ang) * R], [0.0, lerp(1.4, 1.3, k), 0]);
      return { dof: { focus: R, aperture: 0.004, maxblur: 0.008 } };
    },
  };
}

// ============ SHOT 9: slow-motion arrow glances off the plate ============
function shot9({ makeStage }) {
  const TH = 0.95;
  return impactShot(makeStage, 'plate', {
    from: V(0.95, 1.42, 2.2), aim: V(0.08, 1.3, 0.05), TH, speed: 1.8, depth: 0, deflect: true,
    sparkColor: [1, 0.6, 0.22], sparkN: 110, ripple: RIPPLE_SPREAD(0.1, 0.6),
    react(man, t, it) {
      const flinch = it > 0 ? Math.sin(Math.min(it, 0.6) / 0.6 * Math.PI) : 0;
      const grin = smooth(range(it, 0.7, 1.1));
      standPose(man, t, {
        chest: [-0.05 * flinch, -0.1 * flinch, 0], neck: [0.1 * flinch, 0.35 * grin - 0.1 * flinch, 0], head: [0, 0.1 * grin, 0],
      });
      man.setMouth(0.3 * flinch + 0.15 * grin);
    },
    camFn(c, t, it, hit) {
      const k = easeInOut(range(t, 0, 2.2));
      const s = shake(t, it > 0 ? 2.5 * Math.exp(-it * 3) + 0.4 : 0.4, 4);
      const p = hit.point;
      place(c, [p.x + lerp(-0.12, -0.2, k) + s[0], p.y + lerp(0.2, 0.15, k) + s[1], p.z + lerp(1.4, 1.2, k)], [p.x - 0.04, p.y + 0.08, p.z]);
      return { dof: { focus: c.position.distanceTo(p), aperture: 0.007, maxblur: 0.012 }, bloom: 0.6 };
    },
  });
}

// ============ SHOT 10: the archer swings his aim away from the armour ============
function shot10({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [-3, 6, 3] });
  const A = makeArcher(scene);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const k = easeInOut(range(t, 0.35, 1.7));
      A.ar.root.rotation.y = lerp(0, 0.55, k);
      const { nock, dir } = A.pose(1, { pitch: 0.28 * k });
      aimArrow(A.arw, nock.clone().addScaledVector(dir, 0.78), dir);
      const kk = easeInOut(range(t, 0, 2.3));
      place(c, [lerp(-1.5, -1.2, kk), lerp(1.55, 1.5, kk), lerp(2.0, 1.75, kk)], [0.15, 1.3, 0.2]);
      return { dof: { focus: 2.1, aperture: 0.003, maxblur: 0.008 } };
    },
  };
}

// ============ SHOT 11: arrow into the gap under a raised arm ============
function shot11({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const man = makeHuman('plate'); scene.add(man.root);
  const sw = sword(); man.j.rWr.add(sw); sw.position.set(0, -0.07, 0); sw.rotation.x = Math.PI / 2;
  const POSE = (t, pain) => ({
    ...STAND, chest: [idle(t) - 0.05 * pain, 0.25 * pain, 0.05 * pain],
    rSh: [-0.2, 0, -2.55 + 0.25 * pain], rEl: [-0.5, 0, 0],
    neck: [-0.12 * pain, -0.35 * pain, 0], head: [-0.2 * pain, -0.2 * pain, 0.1 * pain],
    lSh: [-0.3 * pain, 0, 0.3 + 0.2 * pain], lEl: [-0.6 * pain - 0.25, 0, 0],
  });
  man.setPose(POSE(0, 0));
  man.root.updateMatrixWorld(true);
  const gap = V(-0.205, 1.36, 0.0);     // the armpit, between breastplate and arm
  const from = V(-2.4, 1.5, 1.6);
  const dir = gap.clone().sub(from).normalize();
  const arw = arrow(); scene.add(arw);
  const sp = sparks(25, { speed: 0.5, spread: 1.4, gravity: -3, life: 0.35, size: 0.008, seed: 12, dir: dir.clone().negate(), color: [1, 0.5, 0.2] });
  sp.position.copy(gap); scene.add(sp);
  const c = cam(36);
  const TH = 1.25;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TH;
      const pain = smooth(range(it, 0.05, 0.5));
      const sh = Math.sin(t * 23) * 0.02 * pain;
      const P = POSE(t, pain); P.neck[1] += sh;
      man.setPose(P);
      man.setMouth(pain * (0.85 + 0.1 * Math.sin(t * 9)));
      const d = it < 0 ? it * 3.2 : 0.05 * easeOut(range(it, 0, 0.2));
      const wob = it > 0 ? Math.sin(it * 38) * 0.05 * Math.exp(-it * 5) : 0;
      aimArrow(arw, gap.clone().addScaledVector(dir, d), dir.clone().add(V(0, wob, wob * 0.6)).normalize());
      sp.update(it);
      const k = easeInOut(range(t, 0, 2.9));
      const s = shake(t, it > 0 ? 3 * Math.exp(-it * 2) + 0.8 : 0.5, 11);
      place(c, [lerp(-0.95, -0.7, k) + s[0], lerp(1.5, 1.52, k) + s[1], lerp(1.55, 1.2, k)], [-0.1, lerp(1.42, 1.45, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(-0.1, 1.45, 0)), aperture: 0.004, maxblur: 0.009 }, bloom: 0.4 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.5, build: shot1 },
  { start: 2.5, end: 4.6, build: shot2 },
  { start: 4.6, end: 7.1, build: shot3 },
  { start: 7.1, end: 10.15, build: shot4 },
  { start: 10.15, end: 13.8, build: shot5 },
  { start: 13.8, end: 17.1, build: shot6 },
  { start: 17.1, end: 20.55, build: shot7 },
  { start: 20.55, end: 23.6, build: shot8 },
  { start: 23.6, end: 25.65, build: shot9 },
  { start: 25.65, end: 27.95, build: shot10 },
  { start: 27.95, end: DURATION + 1, build: shot11 },
];
