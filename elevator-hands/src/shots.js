import * as THREE from 'three';
import { makeHuman, lerpPose } from './human.js';
import { glowSprite, sparks, rippleOverlay, label, elevatorCar, shaft } from './props.js';
import { materials } from './materials.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 37.0;

// [start, text, end?]
export const CAPTIONS = [
  [0.0, 'If your elevator\'s'], [1.04, 'cable snapped'], [2.08, 'could you stop it'], [2.8, 'with your'], [3.12, 'bare hands?'],
  [4.08, 'It sounds simple'], [5.28, 'just push'], [5.92, 'against the walls'], [6.72, 'and brake'],
  [7.44, 'But inside'], [7.92, 'a falling car'], [9.12, 'you fall'], [9.68, 'at exactly'], [10.4, 'the same speed'],
  [11.6, 'so there is'], [12.08, 'nothing'], [12.4, 'to push against'],
  [13.52, 'After ten floors'], [14.88, 'a one-ton car'], [15.92, 'is doing about'], [16.96, '85 km/h'],
  [18.72, 'Stopping that'], [19.36, 'in half a meter'], [20.24, 'would take'], [20.64, 'a force of'], [21.36, 'around 60 tons'],
  [22.64, 'Your arms'], [23.2, 'can manage'], [23.84, 'maybe'], [24.19, 'a hundred kilos'],
  [25.6, 'And jumping'], [26.16, 'at the last second'], [27.44, 'only takes off'], [28.32, 'about'], [28.6, '3 meters'], [29.36, 'per second'],
  [30.08, 'Luckily'], [30.64, 'real elevators'], [31.68, 'have safety brakes'], [32.8, 'that clamp'], [33.36, 'onto the rails'],
  [34.4, 'so they'], [34.8, 'almost never'], [35.52, 'fall at all', 36.5],
];
// [fadeInStart, fullStart, fullEnd, fadeOutEnd] to black, on the "But" turn
export const FADES = [[7.24, 7.36, 7.44, 7.6]];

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
// both hands to two world points
function hands(h, L, R, poleL, poleR, hint = V(0, 1, 0)) {
  ikArm(h, 'l', L, poleL, hint);
  ikArm(h, 'r', R, poleR, hint);
}
function facing(lbl, c) { lbl.quaternion.copy(c.quaternion); }
function pop(lbl, t, t0, s = 1) {
  const k = t < t0 ? 0 : Math.min(1, (t - t0) / 0.18);
  const over = 1 + 0.25 * Math.sin(Math.min(1, (t - t0) / 0.35) * Math.PI) * (t > t0 ? 1 : 0);
  lbl.visible = k > 0; lbl.scale.setScalar(Math.max(1e-3, s * easeOut(k) * over));
}
const insideStage = (makeStage) => makeStage({ shadowSize: 2, sunDir: [-1.5, 6, 6], sun: 1.6 });

// ============ SHOT 1: on top of the car, the cable snaps ============
function shot1({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-2, 8, 6] });
  scene.add(shaft({ floors: 14 }));
  const car = elevatorCar(); scene.add(car);
  const M = materials();
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 12), M.steelDark); scene.add(cab);
  const up = cab.clone(); scene.add(up);
  const stub = new THREE.Group(); const sm = cab.clone(); sm.scale.y = 0.9; sm.position.y = 0.45; stub.add(sm); scene.add(stub);
  const Y0 = 24, TS = 1.3;
  const snapY = Y0 + 2.71 + 0.9;
  const sp = sparks(90, { speed: 1.6, spread: 1.4, gravity: -4, life: 0.6, size: 0.02, seed: 5, dir: V(0, 0.3, 1) });
  sp.position.set(0, snapY, 0); scene.add(sp);
  const fl = glowSprite(0xffd090, 0.4); fl.position.set(0, snapY, 0.05); scene.add(fl);
  const c = cam(52);
  const seg = (m, a, b) => {
    const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5);
    m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  };
  return {
    scene, camera: c,
    update(t) {
      const ft = Math.max(0, t - TS - 0.08);
      const y = Y0 - 0.5 * 9.8 * ft * ft;
      car.position.y = y;
      car.display.set('10');
      const hitch = car.hitch.clone().add(car.position);
      const it = t - TS;
      if (it < 0) {
        const tremble = Math.sin(t * 50) * 0.004 * smooth(range(t, 0.4, TS));
        cab.visible = true; up.visible = false; stub.visible = false;
        seg(cab, hitch, V(tremble, Y0 + 40, 0));
      } else {
        cab.visible = false; up.visible = true; stub.visible = true;
        const lift = 3.5 * it - 1.2 * it * it;
        seg(up, V(0.25 * Math.sin(it * 9) * Math.exp(-it * 2), snapY + lift, 0), V(0, Y0 + 40, 0));
        stub.position.copy(hitch); stub.rotation.z = -0.9 * smooth(range(it, 0, 0.8)); stub.rotation.x = 0.3 * smooth(range(it, 0, 0.8));
      }
      sp.update(it);
      const f = it > 0 ? Math.exp(-it * 6) : 0; fl.material.opacity = f; fl.scale.setScalar(0.1 + 0.6 * f);
      const k = easeInOut(range(t, 0, TS));
      const tilt = smooth(range(t, TS + 0.1, 2.0));
      const s = shake(t, it > 0 ? 4 * Math.exp(-it * 2) + 1 : 0.6, 3);
      const cp = [lerp(0.95, 0.75, k) + s[0], Y0 + lerp(4.3, 4.0, k) + s[1], lerp(2.0, 1.8, k)];
      place(c, cp, [0, lerp(Y0 + lerp(2.7, 3.0, k), Y0 - 3, tilt), 0]);
      return { dof: { focus: 1.9, aperture: 0.002, maxblur: 0.006 }, bloom: 0.6 };
    },
  };
}

// inside the car: man in casual clothes, car at the origin
function insideScene(makeStage) {
  const scene = insideStage(makeStage);
  const car = elevatorCar(); scene.add(car);
  const man = makeHuman('casual'); man.root.position.set(0, 0, -0.35); scene.add(man.root);
  return { scene, car, man };
}

// ============ SHOT 2: he looks at his bare hands ============
function shot2({ makeStage }) {
  const { scene, car, man } = insideScene(makeStage);
  const c = cam(70);
  return {
    scene, camera: c,
    update(t) {
      car.display.set(t < 1 ? '9' : '8');
      const k = easeInOut(range(t, 0.1, 0.8));
      standPose(man, t, { neck: [0.3 * k, 0, 0], head: [0.15 * k, 0, 0] });
      man.root.updateMatrixWorld(true);
      const lift = k;
      const L = man.root.localToWorld(V(lerp(0.24, 0.13, lift), lerp(0.75, 1.35, lift), lerp(0.05, 0.3, lift)));
      const R = man.root.localToWorld(V(lerp(-0.24, -0.13, lift), lerp(0.75, 1.35, lift), lerp(0.05, 0.3, lift)));
      hands(man, L, R, man.root.localToWorld(V(0.7, 0.9, -0.2)), man.root.localToWorld(V(-0.7, 0.9, -0.2)), V(0, 0, -1));
      man.setMouth(0.15 + 0.15 * smooth(range(t, 1.0, 1.4)));
      const s = shake(t, 1.2, 4);
      const kk = easeInOut(range(t, 0, 2.0));
      place(c, [lerp(0.45, 0.32, kk) + s[0], lerp(1.65, 1.7, kk) + s[1], 0.62], [0, lerp(1.25, 1.4, kk), -0.35]);
      return { dof: { focus: 1.1, aperture: 0.002, maxblur: 0.005 } };
    },
  };
}

// ============ SHOT 3: he pushes against the walls ============
function shot3({ makeStage }) {
  const { scene, car, man } = insideScene(makeStage);
  const c = cam(74);
  const spL = sparks(30, { speed: 0.6, spread: 1.2, gravity: -3, life: 0.4, size: 0.012, seed: 3, dir: V(-1, 0.3, 0.4) });
  const spR = sparks(30, { speed: 0.6, spread: 1.2, gravity: -3, life: 0.4, size: 0.012, seed: 4, dir: V(1, 0.3, 0.4) });
  spL.position.set(0.69, 1.32, -0.42); spR.position.set(-0.69, 1.32, -0.42); scene.add(spL, spR);
  return {
    scene, camera: c,
    update(t) {
      car.display.set(String(8 - Math.min(2, Math.floor(t / 1.2))));
      const k = easeInOut(range(t, 0.2, 1.0));
      const strain = smooth(range(t, 1.0, 1.6));
      const sh = Math.sin(t * 31) * 0.015 * strain;
      standPose(man, t, {
        lHip: [0, 0, 0.07 + 0.12 * k], rHip: [0, 0, -0.07 - 0.12 * k], lAn: [0, 0, -0.07 - 0.12 * k], rAn: [0, 0, 0.07 + 0.12 * k],
        drop: -0.03 * k, neck: [-0.1 * strain, sh * 2, 0], head: [-0.1 * strain, 0, 0], chest: [0, sh, 0],
      });
      man.root.updateMatrixWorld(true);
      const L = V(lerp(0.3, 0.64, k), lerp(0.9, 1.32, k), lerp(-0.2, -0.42, k));
      const R = V(lerp(-0.3, -0.64, k), lerp(0.9, 1.32, k), lerp(-0.2, -0.42, k));
      hands(man, L, R, V(0.6, 0.7, -0.9), V(-0.6, 0.7, -0.9), V(0, 1, 0));
      man.setMouth(0.15 + 0.5 * strain);
      spL.update(t - 1.25); spR.update(t - 1.3);
      const s = shake(t, 1 + 1.5 * strain, 6);
      const kk = easeInOut(range(t, 0, 3.4));
      place(c, [lerp(0.42, -0.3, kk) + s[0], lerp(1.7, 1.8, kk) + s[1], 0.63], [0, 1.15, -0.4]);
      return { dof: { focus: 1.1, aperture: 0.0015, maxblur: 0.005 } };
    },
  };
}

// ============ SHOT 4: weightless: he floats, his hands drift off the walls ============
function shot4({ makeStage }) {
  const { scene, car, man } = insideScene(makeStage);
  const M = materials();
  const cup = new THREE.Group();
  const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.015, 20), M.gunDark); lid.position.y = 0.06;
  cup.add(cm, lid); scene.add(cup);
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.15, 0.008), M.gunDark); scene.add(phone);
  const c = cam(72);
  return {
    scene, camera: c,
    update(t) {
      car.display.set(String(Math.max(1, 6 - Math.floor(t / 1.1))));
      const f = smooth(range(t, 0.1, 2.5));      // float amount
      const sway = Math.sin(t * 1.3);
      man.setPose({
        drop: 0.32 * f, pelvis: [0.06 * f * sway, 0.15 * f * Math.sin(t * 0.7), 0.04 * f * sway],
        spine: [0.05 * f, 0, 0], chest: [0.04 * f, 0, 0.03 * sway * f], neck: [0.15 * f - 0.1, 0.25 * Math.sin(t * 0.9) * f, 0], head: [0.1, 0, 0],
        lHip: [-0.35 * f, 0, 0.12], lKn: [0.6 * f, 0, 0], lAn: [0.3 * f, 0, 0],
        rHip: [-0.15 * f, 0, -0.12], rKn: [0.85 * f, 0, 0], rAn: [0.3 * f, 0, 0],
        lSh: [-0.2 * f, 0, 0.16 + 1.0 * f], rSh: [-0.3 * f, 0, -0.16 - 0.95 * f], lEl: [-0.4 - 0.4 * f, 0, 0], rEl: [-0.4 - 0.5 * f, 0, 0],
      });
      man.setMouth(0.25 + 0.5 * f);
      cup.position.set(0.32 + 0.04 * Math.sin(t), lerp(0.06, 0.75, f) + 0.05 * Math.sin(t * 1.7), 0.18); cup.rotation.set(t * 0.6, 0, t * 0.9);
      phone.position.set(-0.3, lerp(0.004, 1.0, smooth(range(t, 0.3, 3.0))), 0.25); phone.rotation.set(-Math.PI / 2 + t * 0.7, t * 0.4, 0.3);
      const s = shake(t, 2, 8);
      const kk = easeInOut(range(t, 0, 6.0));
      place(c, [lerp(-0.45, 0.45, kk) + s[0], lerp(1.55, 2.0, kk) + s[1], 0.62], [0, lerp(1.35, 1.5, kk), -0.4]);
      return { dof: { focus: 1.1, aperture: 0.0015, maxblur: 0.005 } };
    },
  };
}

// ============ SHOT 5: the car plunges past the floors, speed counter climbs ============
function shot5({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-1, 8, 6] });
  scene.add(shaft({ floors: 14 }));
  const car = elevatorCar(); scene.add(car);
  const M = materials();
  // speed lines
  const lines = new THREE.Group();
  const lm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false });
  for (let i = 0; i < 40; i++) {
    const r1 = Math.sin(i * 12.9898) * 43758.5453 % 1, r2 = Math.sin(i * 78.233) * 12345.678 % 1;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1.6, 0.008), lm);
    m.position.set(Math.abs(r1) * 2.4 - 1.2, (i / 40) * 40 - 2, 0.9 + Math.abs(r2) * 0.8); lines.add(m);
  }
  scene.add(lines);
  const ton = label('1 TON', { color: '#ffffff', stroke: '#111', size: 200, width: 0.9 }); scene.add(ton);
  const spd = label('0 km/h', { color: '#ffd400', stroke: '#111', size: 200, width: 1.1 }); scene.add(spd);
  const c = cam(55);
  const y = t => 30 - 1.05 * t * t;
  return {
    scene, camera: c,
    update(t) {
      const cy = y(t);
      car.position.y = cy;
      car.display.set(String(clamp(Math.floor(cy / 3) + 1, 1, 10)));
      lines.visible = t > 0.6;
      const kmh = Math.round(85 * smooth(range(t, 2.5, 3.6)));
      spd.set(`${kmh} km/h`);
      const lag = 0.5 * Math.sin(t * 0.8);
      const s = shake(t, 3 + 2 * t / 5, 9);
      const cp = [0.95 + s[0], cy + lerp(3.0, 3.4, t / 5.2) + s[1], 2.5];
      place(c, cp, [-0.45, cy + 0.9 + lag * 0.1, 0]);
      ton.position.set(0.2, cy + 2.45, 0.9); facing(ton, c); pop(ton, t, 1.45);
      spd.position.set(0.1, cy + 1.35, 1.05); facing(spd, c); pop(spd, t, 2.4);
      return { dof: { focus: 3.0, aperture: 0.0012, maxblur: 0.005 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 6: a man in the pit, hands up, the car coming down (slow motion) ============
function shot6({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-1.5, 8, 7] });
  scene.add(shaft({ floors: 4 }));
  const car = elevatorCar(); scene.add(car);
  const man = makeHuman('casual'); man.root.position.set(0, 0, 0.1); scene.add(man.root);
  const rp = rippleOverlay(car.plank);
  const big = label('60 TONS', { color: '#ff3b30', stroke: '#111', size: 210, width: 0.85 }); scene.add(big);
  const half = label('0.5 m', { color: '#ffffff', stroke: '#111', size: 190, width: 0.7 }); scene.add(half);
  const c = cam(48);
  return {
    scene, camera: c,
    update(t) {
      const cy = lerp(4.6, 2.55, easeOut(range(t, 0, 3.9)));
      car.position.y = cy;
      const fear = smooth(range(t, 0.3, 1.0));
      man.setPose({
        ...STAND, drop: -0.04 * fear,
        lHip: [0, 0, 0.14], rHip: [0, 0, -0.14], lAn: [0, 0, -0.14], rAn: [0, 0, 0.14], lKn: [0.1 * fear, 0, 0], rKn: [0.1 * fear, 0, 0],
        neck: [-0.35, Math.sin(t * 20) * 0.01 * fear, 0], head: [-0.25, 0, 0],
        lSh: [lerp(0.05, -2.95, fear), 0, lerp(0.16, 0.22, fear)], rSh: [lerp(0.05, -2.95, fear), 0, lerp(-0.16, -0.22, fear)],
        lEl: [-0.25 + 0.1 * fear, 0, 0], rEl: [-0.25 + 0.1 * fear, 0, 0],
      });
      man.setMouth(0.2 + 0.7 * fear);
      const u = rp.material.uniforms;
      u.uCenter.value.set(0, -0.07, 0.1);
      const it = t - 2.9;
      u.uAmp.value = it > 0 ? Math.min(1, it * 4) : 0;
      u.uRadius.value = it > 0 ? 0.1 + easeOut(range(it, 0, 1)) * 0.9 : 0;
      u.uRings.value = 60; u.uSpot.value = 0.12; u.uSpotAmp.value = 1; u.uTime.value = t;
      const s = shake(t, 1 + 3 * smooth(range(t, 2.9, 3.3)), 2);
      const kk = easeInOut(range(t, 0, 3.9));
      place(c, [lerp(1.0, 0.85, kk) + s[0], lerp(0.55, 0.7, kk) + s[1], lerp(2.6, 2.3, kk)], [0, lerp(2.2, 2.0, kk), 0]);
      big.position.set(0.5, cy - 0.5, 0.95); facing(big, c); pop(big, t, 2.95);
      half.position.set(-0.45, cy - 0.3, 0.9); facing(half, c); pop(half, t, 0.85, 0.9);
      return { dof: { focus: 2.5, aperture: 0.0015, maxblur: 0.005 }, bloom: 0.4 };
    },
  };
}

// ============ SHOT 7: lifting a 100 kg crate is already a struggle ============
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5 });
  const man = makeHuman('casual'); scene.add(man.root);
  const M = materials();
  const crate = new THREE.Group();
  const cb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.42), M.wood); cb.castShadow = cb.receiveShadow = true; crate.add(cb);
  for (const y of [-0.17, 0.17]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.44), M.woodDark); b.position.y = y; b.castShadow = true; crate.add(b); }
  const kg = label('100 kg', { color: '#111', stroke: null, size: 210, width: 0.42 }); kg.position.z = 0.222; crate.add(kg);
  scene.add(crate);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const lift = easeInOut(range(t, 0.15, 1.4));
      const strain = smooth(range(t, 0.6, 1.2));
      const sh = Math.sin(t * 29) * 0.012 * strain;
      man.setPose({
        ...STAND, drop: -0.06 + 0.03 * lift,
        lHip: [-0.15, 0, 0.16], rHip: [-0.15, 0, -0.16], lKn: [0.3 - 0.1 * lift, 0, 0], rKn: [0.3 - 0.1 * lift, 0, 0], lAn: [-0.15, 0, -0.16], rAn: [-0.15, 0, 0.16],
        spine: [0.15 - 0.2 * lift, 0, 0], chest: [-0.05 * lift + sh, 0, 0], neck: [-0.15 * strain, sh * 2, 0], head: [-0.1 * strain, 0, sh],
      });
      man.setMouth(0.3 + 0.45 * strain);
      crate.position.set(sh * 0.6, lerp(0.75, 1.12, lift) + Math.sin(t * 7) * 0.008 * strain, 0.38);
      crate.rotation.z = sh * 2;
      man.root.updateMatrixWorld(true); crate.updateMatrixWorld(true);
      hands(man, crate.localToWorld(V(0.27, -0.02, 0)), crate.localToWorld(V(-0.27, -0.02, 0)), V(0.8, 0.9, -0.2), V(-0.8, 0.9, -0.2), V(0, 0, 1));
      const s = shake(t, 0.8, 5);
      const kk = easeInOut(range(t, 0, 2.9));
      place(c, [lerp(0.6, 0.35, kk) + s[0], lerp(1.35, 1.45, kk) + s[1], lerp(2.6, 2.1, kk)], [0, lerp(1.2, 1.35, kk), 0]);
      return { dof: { focus: 2.2, aperture: 0.0015, maxblur: 0.005 } };
    },
  };
}

// ============ SHOT 8: he jumps at the last second ============
const CROUCH = {
  drop: -0.3, spine: [0.35, 0, 0], chest: [0.1, 0, 0], neck: [-0.3, 0, 0], head: [-0.15, 0, 0],
  lHip: [-1.15, 0, 0.12], rHip: [-1.15, 0, -0.12], lKn: [1.7, 0, 0], rKn: [1.7, 0, 0], lAn: [-0.55, 0, 0], rAn: [-0.55, 0, 0],
  lSh: [0.7, 0, 0.25], rSh: [0.7, 0, -0.25], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0],
};
const LEAP = {
  drop: 0.32, spine: [-0.1, 0, 0], chest: [-0.05, 0, 0], neck: [-0.2, 0, 0], head: [-0.1, 0, 0],
  lHip: [-0.1, 0, 0.08], rHip: [0.05, 0, -0.08], lKn: [0.35, 0, 0], rKn: [0.2, 0, 0], lAn: [0.35, 0, 0], rAn: [0.35, 0, 0],
  lSh: [-2.7, 0, 0.3], rSh: [-2.7, 0, -0.3], lEl: [-0.3, 0, 0], rEl: [-0.3, 0, 0],
};
function shot8({ makeStage }) {
  const { scene, car, man } = insideScene(makeStage);
  const a = label('24 m/s', { color: '#ffffff', stroke: '#111', size: 200, width: 0.55 });
  const b = label('-3 m/s', { color: '#ffd400', stroke: '#111', size: 200, width: 0.5 });
  for (const l of [a, b]) { l.material.depthTest = false; l.renderOrder = 20; scene.add(l); }
  a.position.set(-0.28, 2.1, -0.62); b.position.set(0.26, 1.8, -0.62);
  const c = cam(74);
  return {
    scene, camera: c,
    update(t) {
      car.display.set('1');
      const base = { ...STAND, neck: [0.2, 0, 0], head: [0.1, 0, 0] };
      const crouch = easeInOut(range(t, 0.1, 1.0));
      const leap = t < 1.25 ? 0 : t < 1.6 ? easeOut(range(t, 1.25, 1.6)) : 1 - 0.25 * smooth(range(t, 2.4, 3.6));
      const p = t < 1.25 ? lerpPose(base, CROUCH, crouch) : lerpPose(CROUCH, LEAP, leap);
      man.setPose(p);
      man.setMouth(t < 1.25 ? 0.2 + 0.2 * crouch : 0.8);
      const s = shake(t, 1.5 + 2 * smooth(range(t, 1.25, 1.5)), 12);
      const kk = easeInOut(range(t, 0, 4.4));
      const up = smooth(range(t, 1.2, 1.7));
      place(c, [lerp(0.45, 0.3, kk) + s[0], lerp(1.3, 1.65, kk) + 0.35 * up + s[1], 0.63], [0, lerp(1.0, 1.45, kk) + 0.5 * up, -0.4]);
      pop(a, t, 0.9); pop(b, t, 3.05);
      return { dof: { focus: 1.1, aperture: 0.0012, maxblur: 0.004 } };
    },
  };
}

// ============ SHOT 9: the safety brake clamps onto the rail ============
function shot9({ makeStage }) {
  const scene = makeStage({ shadowSize: 2, sunDir: [-2, 6, 6] });
  const M = materials();
  // rail (blade thin along z), with bolts so its motion reads
  const rail = new THREE.Group(); scene.add(rail);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 30, 0.026), M.steel); blade.position.y = 0; rail.add(blade);
  const flange = new THREE.Mesh(new THREE.BoxGeometry(0.03, 30, 0.2), M.steelDark); flange.position.x = 0.075; rail.add(flange);
  for (let i = 0; i < 40; i++) {
    for (const z of [-0.07, 0.07]) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 10), M.steelDark); bt.rotation.z = Math.PI / 2; bt.position.set(0.06, -15 + i * 0.75, z); rail.add(bt); }
  }
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 30, 3), M.concrete); wall.position.x = 0.4; scene.add(wall);
  // brake on the car, moving down
  const brk = new THREE.Group(); scene.add(brk);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.3), M.yellow); housing.position.x = -0.12; brk.add(housing);
  const jaws = [];
  for (const s of [1, -1]) {
    const j = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.05), M.redPaint); j.position.set(-0.01, 0, s * 0.1); brk.add(j); jaws.push(j);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.12), M.yellow); cap.position.set(-0.08, 0.13, s * 0.09); brk.add(cap);
  }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 0.18), M.gunDark); frame.position.set(-0.27, 1.2, 0); brk.add(frame);
  const carSide = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3, 1.6), M.carWall); carSide.position.set(-0.45, 1.25, -0.5); brk.add(carSide);
  brk.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const bursts = [];
  const TC = 2.9, V0 = 3.0, DEC = 0.7;
  const yAt = t => t < TC ? -V0 * t : -V0 * TC - V0 * (Math.min(t - TC, DEC) - Math.min(t - TC, DEC) ** 2 / (2 * DEC));
  for (let i = 0; i < 6; i++) {
    const tb = TC + i * 0.1;
    for (const s of [1, -1]) {
      const sp = sparks(26, { speed: 1.0, spread: 0.9, gravity: -3, life: 0.45, size: 0.012, seed: 30 + i * 2 + (s > 0 ? 1 : 0), dir: V(-0.5, 0.9, s * 0.6) });
      sp.position.set(0.0, yAt(tb) - 0.11, s * 0.04); scene.add(sp); bursts.push([sp, tb]);
    }
  }
  const glow = glowSprite(0xffa050, 0.2); scene.add(glow);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const y = yAt(t);
      brk.position.y = y;
      const close = smooth(range(t, TC - 0.12, TC));
      jaws[0].position.z = lerp(0.1, 0.039, close); jaws[1].position.z = -lerp(0.1, 0.039, close);
      for (const [sp, tb] of bursts) sp.update(t - tb);
      const hot = t > TC ? Math.exp(-(t - TC) * 1.5) : 0;
      glow.position.set(0.02, y, 0.03); glow.material.opacity = 0.8 * hot; glow.scale.setScalar(0.1 + 0.15 * hot);
      const sliding = t > TC && t < TC + DEC;
      const s = shake(t, sliding ? 5 : t > TC ? 1.5 * Math.exp(-(t - TC - DEC) * 2) + 0.4 : 0.8, 7);
      // the camera falls with the brake until it bites, then drifts to rest
      const cy = t < TC ? y : yAt(TC) - V0 * 0.35 * (1 - Math.exp(-(t - TC) * 3)) / 1.05;
      const kk = easeInOut(range(t, 0, 3.9));
      place(c, [lerp(0.14, 0.08, kk) + s[0], cy + lerp(0.85, 0.7, kk) + s[1], lerp(0.68, 0.58, kk)], [-0.04, cy - 0.04, 0]);
      return { dof: { focus: 0.75, aperture: 0.006, maxblur: 0.01 }, bloom: 0.7 };
    },
  };
}

// ============ SHOT 10: the car stands safely, doors open, he's fine ============
function shot10({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-1.5, 7, 8] });
  scene.add(shaft({ floors: 5 }));
  const car = elevatorCar(); car.position.y = 3.0; scene.add(car);
  const man = makeHuman('casual'); man.root.position.set(0, 3.0, -0.1); scene.add(man.root);
  const c = cam(42);
  return {
    scene, camera: c,
    update(t) {
      car.display.set('2');
      car.openDoors(easeInOut(range(t, -0.2, 0.9)));
      man.setPose({ ...STAND, chest: [idle(t) - 0.03, 0, 0], neck: [-0.05, 0.12 * Math.sin(t * 0.8), 0], head: [-0.05, 0, 0.06] });
      handsOnHips(man);
      man.setMouth(0.12 + 0.12 * smooth(range(t, 1.0, 1.6)));
      const kk = easeInOut(range(t, 0, 3.1));
      place(c, [lerp(0.25, 0.4, kk), lerp(4.6, 4.75, kk), lerp(2.6, 4.0, kk)], [0, lerp(4.45, 4.3, kk), 0]);
      return { dof: { focus: lerp(2.6, 4.0, kk), aperture: 0.0015, maxblur: 0.005 } };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.05, build: shot1 },
  { start: 2.05, end: 4.05, build: shot2 },
  { start: 4.05, end: 7.44, build: shot3 },
  { start: 7.44, end: 13.45, build: shot4 },
  { start: 13.45, end: 18.65, build: shot5 },
  { start: 18.65, end: 22.55, build: shot6 },
  { start: 22.55, end: 25.5, build: shot7 },
  { start: 25.5, end: 30.0, build: shot8 },
  { start: 30.0, end: 33.9, build: shot9 },
  { start: 33.9, end: DURATION + 1, build: shot10 },
];
