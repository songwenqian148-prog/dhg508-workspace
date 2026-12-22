'use strict';
/* =========================================================================
   陋巷纪年 · models/rat —— 老鼠（放样躯干、可动四肢、分节尾巴、耳朵胡须）
   ========================================================================= */
const RAT_SKINS = {
  agouti: { back: '#5c4a38', side: '#6e5a44', belly: '#b0a08a', tail: '#a87f70', ear: '#b98f80', eye: '#120e0a' },
  gray: { back: '#4b4844', side: '#5c5852', belly: '#a9a49a', tail: '#a08478', ear: '#b39688', eye: '#100e0c' },
  black: { back: '#2e2a28', side: '#3a3532', belly: '#8a8278', tail: '#9a7f72', ear: '#a8867a', eye: '#0a0808' },
  white: { back: '#d8d2c6', side: '#e4ded2', belly: '#f4efe6', tail: '#d0a898', ear: '#e0b4a8', eye: '#a03028' },
  brown: { back: '#6b4f34', side: '#7d6042', belly: '#c4b096', tail: '#b08878', ear: '#c09a88', eye: '#140f0a' }
};
function buildRat(skinKey, scale, opt) {
  const skin = RAT_SKINS[skinKey] || RAT_SKINS.agouti;
  const o = opt || {};
  const g = new THREE.Group();
  g.scale.setScalar(scale || 0.36);
  const root = new THREE.Group();
  g.add(root);
  blobShadow(g, 0.34, 0.28);

  // ---- 躯干
  const bodyRings = [
    { z: -0.30, y: 0.155, rx: 0.075, ry: 0.062 },
    { z: -0.25, y: 0.168, rx: 0.128, ry: 0.108 },
    { z: -0.16, y: 0.176, rx: 0.163, ry: 0.138 },
    { z: -0.05, y: 0.176, rx: 0.172, ry: 0.146 },
    { z: 0.05, y: 0.170, rx: 0.156, ry: 0.134 },
    { z: 0.14, y: 0.164, rx: 0.128, ry: 0.112 },
    { z: 0.21, y: 0.160, rx: 0.098, ry: 0.090 }
  ];
  const bodyMat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.93, metalness: 0.0, bumpMap: furBump(), bumpScale: 0.006
  });
  const bodyMesh = new THREE.Mesh(makeLoft(bodyRings, skin.back, skin.belly, 16), bodyMat);
  bodyMesh.castShadow = true;
  root.add(bodyMesh);

  // 侧腹绒毛（浅色薄壳）
  const sideRings = bodyRings.map(function (r) { return { z: r.z, y: r.y - 0.012, rx: r.rx * 1.015, ry: r.ry * 1.01 }; });
  const sideMesh = new THREE.Mesh(makeLoft(sideRings, skin.side, skin.belly, 16), bodyMat);
  sideMesh.castShadow = false;
  sideMesh.scale.set(1, 1, 1);
  root.add(sideMesh);

  // ---- 头部（可转动）
  const headG = new THREE.Group();
  headG.position.set(0, 0.176, 0.235);
  root.add(headG);
  const headRings = [
    { z: -0.02, y: 0.012, rx: 0.098, ry: 0.088 },
    { z: 0.035, y: 0.020, rx: 0.108, ry: 0.096 },
    { z: 0.085, y: 0.014, rx: 0.100, ry: 0.086 },
    { z: 0.135, y: 0.000, rx: 0.070, ry: 0.060 },
    { z: 0.175, y: -0.010, rx: 0.038, ry: 0.034 },
    { z: 0.198, y: -0.014, rx: 0.022, ry: 0.020 }
  ];
  const headMesh = new THREE.Mesh(makeLoft(headRings, skin.back, skin.belly, 14), bodyMat);
  headMesh.castShadow = true;
  headG.add(headMesh);

  // 鼻尖 + 嘴
  partSphere(headG, 0.019, 0.016, 0.016, '#c98a86', 0, -0.014, 0.203, 0.7);
  partSphere(headG, 0.013, 0.012, 0.014, '#b87a76', 0, -0.02, 0.216, 0.7);
  partBox(headG, 0.05, 0.012, 0.05, skin.belly, 0, -0.045, 0.16, 0.16, 0, 0, 0.9);
  // 眼睛
  for (const s of [-1, 1]) {
    const eye = partSphere(headG, 0.019, 0.020, 0.018, skin.eye, s * 0.062, 0.036, 0.105, 0.35);
    const hl = partSphere(headG, 0.006, 0.006, 0.005, '#f0f0e8', s * 0.066, 0.043, 0.121, 0.3);
    hl.castShadow = false;
  }
  // 耳朵
  const ears = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.082, 0.078, 0.038);
    eg.rotation.z = s * 0.42;
    eg.rotation.y = s * -0.25;
    const outer = mesh(gSphere(), matFor(skin.ear, 0.8), 0.10, 0.115, 0.028);
    outer.castShadow = true;
    eg.add(outer);
    const inner = mesh(gSphere(), matFor('#d8a89c', 0.75), 0.072, 0.085, 0.016);
    inner.position.z = 0.012;
    eg.add(inner);
    headG.add(eg);
    ears.push(eg);
  }
  // 胡须
  const whiskers = [];
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const w = mesh(gCyl(), matFor('#e8e0d0', 0.6), 0.0022, 0.15, 0.0022);
      w.position.set(s * 0.035, -0.01 + k * 0.012, 0.155);
      w.rotation.z = s * (0.5 + k * 0.12);
      w.rotation.y = s * 0.35;
      w.rotation.x = -0.15 - k * 0.1;
      w.castShadow = false;
      headG.add(w);
      whiskers.push(w);
    }
  }
  // ---- 四肢
  const legs = [];
  function makeLeg(x, z, front) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.135, z);
    root.add(hip);
    const thigh = partCapsule(hip, 0.028, 0.075, skin.side, 0, -0.045, front ? 0.012 : -0.008, 0, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.088, front ? 0.012 : -0.008);
    hip.add(knee);
    const shin = partCapsule(knee, 0.021, 0.07, skin.side, 0, -0.038, 0, 0, 0);
    const foot = partBox(knee, 0.045, 0.018, 0.085, skin.belly, 0, -0.078, 0.022, 0, 0, 0, 0.8);
    return { hip: hip, knee: knee, foot: foot, front: front };
  }
  legs.push(makeLeg(-0.095, 0.115, true));
  legs.push(makeLeg(0.095, 0.115, true));
  legs.push(makeLeg(-0.115, -0.155, false));
  legs.push(makeLeg(0.115, -0.155, false));

  // ---- 尾巴
  const tail = [];
  let parentT = root;
  let tz = -0.30, ty = 0.155;
  for (let i = 0; i < 6; i++) {
    const piv = new THREE.Group();
    piv.position.set(0, i === 0 ? ty : 0, i === 0 ? tz : -0.072);
    const r0 = 0.024 - i * 0.0032;
    const seg = mesh(gCyl(), matFor(skin.tail, 0.72), r0 * 2, 0.082, (r0 * 0.85) * 2);
    seg.position.z = -0.041;
    seg.rotation.x = Math.PI / 2;
    seg.castShadow = true;
    piv.add(seg);
    parentT.add(piv);
    tail.push(piv);
    parentT = piv;
  }

  // ---- 携带的粮粒
  const carry = new THREE.Group();
  carry.position.set(0, -0.02, 0.19);
  carry.visible = false;
  const grain = partBox(carry, 0.06, 0.04, 0.05, '#e0bc55', 0, 0, 0, 0.2, 0.4, 0, 0.7);
  grain.castShadow = true;
  headG.add(carry);

  // ---- 巨鼠/白化等视觉变异
  if (o.big) root.scale.setScalar(1.12);
  const rig = {
    type: 'rat', g: g, root: root, body: bodyMesh, head: headG, ears: ears, legs: legs,
    tail: tail, whiskers: whiskers, carry: carry, t: Math.random() * 10, phase: 0,
    breathe: 0, twitch: 0, blinkT: rand(1, 4), sit: 0
  };
  return rig;
}

/* =========================================================================
   猫
   ========================================================================= */
