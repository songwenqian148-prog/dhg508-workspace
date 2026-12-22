'use strict';
/* =========================================================================
   陋巷纪年 · models/cat —— 野猫（重写）

   旧版比例失控（比人还胖），胡须会渲染成两片大板。这一版按猫的真实比例重搭：
   身长 ≈ 0.55、肩高 ≈ 0.28、头宽 ≈ 0.2（相对 1.7 米的人），
   只保留能看懂的结构：躯干、头、耳、眼、四条腿、六节尾巴。
   ========================================================================= */
const CAT_SKINS = {
  black: { back: '#232326', side: '#2d2d31', belly: '#45454a', tail: '#232326', ear: '#3a2e30', eye: '#c8d840' },
  orange: { back: '#a06428', side: '#b87434', belly: '#d8b483', tail: '#8a5624', ear: '#c08a70', eye: '#d8e060' },
  gray: { back: '#5e5e64', side: '#6e6e74', belly: '#a8a8ae', tail: '#525258', ear: '#8a7a78', eye: '#c8e058' },
  white: { back: '#cfcac2', side: '#ddd8d0', belly: '#eeeae2', tail: '#cfcac2', ear: '#d8a8a0', eye: '#8ac8e0' }
};

function buildCat(skinKey, scale) {
  const skin = CAT_SKINS[skinKey] || CAT_SKINS.gray;
  const g = new THREE.Group();
  g.scale.setScalar(scale || 0.62);
  const root = new THREE.Group();
  g.add(root);
  if (typeof blobShadow === 'function') blobShadow(g, 0.32, 0.24);

  // 躯干：从尾根到胸口
  const rings = [
    { z: -0.26, y: 0.23, rx: 0.055, ry: 0.05 },
    { z: -0.20, y: 0.235, rx: 0.095, ry: 0.085 },
    { z: -0.08, y: 0.24, rx: 0.115, ry: 0.10 },
    { z: 0.04, y: 0.238, rx: 0.112, ry: 0.098 },
    { z: 0.15, y: 0.235, rx: 0.095, ry: 0.085 },
    { z: 0.21, y: 0.235, rx: 0.07, ry: 0.065 }
  ];
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.92,
    bumpMap: (typeof furBump === 'function' ? furBump() : null),
    bumpScale: 0.006
  });
  const body = new THREE.Mesh(makeLoft(rings, skin.back, skin.belly, 14), mat);
  body.castShadow = true;
  root.add(body);
  // 肩、臀
  partSphere(root, 0.09, 0.085, 0.10, skin.side, 0, 0.235, -0.17, 0.9);
  partSphere(root, 0.085, 0.08, 0.095, skin.side, 0, 0.232, 0.13, 0.9);
  // 三道虎斑
  for (let i = 0; i < 3; i++) {
    const st = partBox(root, 0.10 - i * 0.01, 0.012, 0.035, '#2a2520',
      0, 0.325 - i * 0.008, -0.12 + i * 0.10, 0, 0, 0, 0.9);
    st.castShadow = false;
  }

  // 头
  const headG = new THREE.Group();
  headG.position.set(0, 0.27, 0.235);
  root.add(headG);
  partSphere(headG, 0.095, 0.088, 0.09, skin.side, 0, 0.01, 0, 0.9);
  partSphere(headG, 0.055, 0.045, 0.05, skin.belly, 0, -0.03, 0.062, 0.92);   // 口鼻
  partSphere(headG, 0.016, 0.012, 0.012, '#c9898a', 0, -0.012, 0.108, 0.7);    // 鼻头
  // 眼睛：小、黄绿、竖瞳
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = partSphere(headG, 0.019, 0.021, 0.014, skin.eye, s * 0.042, 0.028, 0.076, 0.35);
    e.userData.sy = e.scale.y;   // 眨眼时乘这个基准，而不是把 scale 设成 1
    partBox(headG, 0.006, 0.026, 0.008, '#141210', s * 0.042, 0.028, 0.086, 0, 0, 0, 0.4);
    eyes.push(e);
  }
  // 耳：锥体 + 内耳
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.055, 0.075, -0.005);
    ear.rotation.z = s * 0.16;
    const c = mesh(gCone(), matFor(skin.ear, 0.88), 0.075, 0.11, 0.04);
    c.position.y = 0.045;
    ear.add(c);
    const inn = mesh(gCone(), matFor('#c89088', 0.85), 0.04, 0.06, 0.015);
    inn.position.set(0, 0.038, 0.018);
    ear.add(inn);
    headG.add(ear);
    ears.push(ear);
  }
  const whiskers = [];

  // 四条腿
  const legs = [];
  function leg(x, z, front) {
    const hip = new THREE.Group();
    hip.position.set(x, 0.20, z);
    root.add(hip);
    partCapsule(hip, front ? 0.032 : 0.036, front ? 0.10 : 0.095, skin.side, 0, -0.05, 0, 0, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.10, front ? 0.01 : -0.008);
    hip.add(knee);
    partCapsule(knee, 0.024, 0.095, skin.side, 0, -0.045, 0, 0, 0);
    const paw = partSphere(knee, 0.036, 0.024, 0.05, skin.belly, 0, -0.093, 0.012, 0.9);
    return { hip: hip, knee: knee, paw: paw, front: front };
  }
  legs.push(leg(-0.085, 0.13, true));
  legs.push(leg(0.085, 0.13, true));
  legs.push(leg(-0.095, -0.15, false));
  legs.push(leg(0.095, -0.15, false));

  // 尾巴：六节，由粗到细
  const tail = [];
  let par = root;
  for (let i = 0; i < 6; i++) {
    const piv = new THREE.Group();
    if (i === 0) piv.position.set(0, 0.235, -0.25);
    else piv.position.set(0, 0.012, -0.062);
    const r = 0.022 - i * 0.0026;
    const seg = mesh(gCyl(), matFor(i > 4 ? '#2a2420' : skin.tail, 0.85), r * 2, 0.07, r * 2);
    seg.position.z = -0.035;
    seg.rotation.x = Math.PI / 2;
    seg.castShadow = true;
    piv.add(seg);
    par.add(piv);
    tail.push(piv);
    par = piv;
  }

  const cue = partBox(g, 0.14, 0.14, 0.14, '#e03028', 0, 0.55, 0, 0, 0, 0, 0.6);
  cue.visible = false;

  return {
    type: 'cat', g: g, root: root, body: body, head: headG, legs: legs, tail: tail,
    ears: ears, eyes: eyes, whiskers: whiskers, cue: cue,
    t: Math.random() * 10, phase: 0, curl: 0,
    blink: rand(1, 4), blinkT: 0, earTw: 0, twitch: rand(1, 3), sit: false
  };
}
