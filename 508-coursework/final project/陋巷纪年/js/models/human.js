'use strict';
/* =========================================================================
   陋巷纪年 · models/human —— 人类（按年代/身份换装）
   ========================================================================= */
const HUMAN_CFG = {
  peasant: { robe: '#8a7350', robe2: '#6e5a3e', skin: '#c8a07a', hair: '#2a211a', hat: 'straw', face: 'none', gear: 'pole', build: 1.0, robeLong: 0.55 },
  merchant: { robe: '#7a6a8a', robe2: '#5e5070', skin: '#c8a07a', hair: '#221a14', hat: 'futou', face: 'none', gear: 'none', build: 1.0, robeLong: 0.8 },
  soldier: { robe: '#6a5a48', robe2: '#4e4234', skin: '#c8a07a', hair: '#221a14', hat: 'helmet', face: 'none', gear: 'spear', build: 1.04, robeLong: 0.4 },
  doc: { robe: '#2a2a2c', robe2: '#1c1c1e', skin: '#d8c8b0', hair: '#1a1612', hat: 'wideHat', face: 'beak', gear: 'stick', build: 1.02, robeLong: 0.95 },
  monk: { robe: '#5a4a34', robe2: '#463826', skin: '#c8a07a', hair: '#3a2e22', hat: 'hood', face: 'none', gear: 'none', build: 1.0, robeLong: 0.95 },
  officer: { robe: '#8a3a30', robe2: '#6a2a22', skin: '#c8a07a', hair: '#221a14', hat: 'futou', face: 'none', gear: 'saber', build: 1.02, robeLong: 0.85 },
  porter: { robe: '#b8b0a0', robe2: '#8e8678', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'none', gear: 'stretcher', build: 1.0, robeLong: 0.5 },
  doctor1910: { robe: '#e8e6dc', robe2: '#c8c6bc', skin: '#d8c8b0', hair: '#221a14', hat: 'cloth', face: 'mask', gear: 'case', build: 1.0, robeLong: 0.8 },
  soldier1910: { robe: '#5a5a44', robe2: '#464634', skin: '#c8a07a', hair: '#221a14', hat: 'cap', face: 'none', gear: 'rifle', build: 1.02, robeLong: 0.45 },
  laborer1910: { robe: '#6a5844', robe2: '#524434', skin: '#c8a07a', hair: '#221a14', hat: 'felt', face: 'none', gear: 'none', build: 1.02, robeLong: 0.55 },
  worker: { robe: '#3e4e6a', robe2: '#2e3c54', skin: '#c8a07a', hair: '#221a14', hat: 'cap', face: 'none', gear: 'spade', build: 1.0, robeLong: 0.45 },
  cadre: { robe: '#4a4e42', robe2: '#3a3e34', skin: '#c8a07a', hair: '#221a14', hat: 'cap', face: 'none', gear: 'armband', build: 1.0, robeLong: 0.5 },
  catcher: { robe: '#3a3a32', robe2: '#2c2c26', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'none', gear: 'gong', build: 1.02, robeLong: 0.5 },
  // —— 六个「认得你的人」：一人一套行头 ——
  beggar: { robe: '#5f5142', robe2: '#463c30', skin: '#c8a07a', hair: '#2a211a', hat: 'cloth', face: 'none', gear: 'bowl', build: 0.96, robeLong: 0.55, idle: 'beg' },
  coroner: { robe: '#3e362e', robe2: '#2a241e', skin: '#c8a07a', hair: '#221a14', hat: 'felt', face: 'none', gear: 'rope', build: 1.02, robeLong: 0.6, idle: 'coroner' },
  watchman: { robe: '#4a4438', robe2: '#332f26', skin: '#c8a07a', hair: '#221a14', hat: 'felt', face: 'none', gear: 'lantern', build: 1.0, robeLong: 0.6, idle: 'watchman' },
  nightsoil: { robe: '#57493a', robe2: '#3c3328', skin: '#c8a07a', hair: '#221a14', hat: 'felt', face: 'none', gear: 'bucket', build: 1.0, robeLong: 0.5, idle: 'nightsoil' },
  scavenger: { robe: '#5a5a4a', robe2: '#3e3e32', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'none', gear: 'sack', build: 0.98, robeLong: 0.5, idle: 'scavenger' },
  sleeper: { robe: '#4a4a52', robe2: '#34343c', skin: '#c8a07a', hair: '#221a14', hat: 'none', face: 'maskBlue', gear: 'blanket', build: 0.98, robeLong: 0.55, idle: 'sleeper' },
  // —— 六个「高处的人」 ——
  grainmerchant: { robe: '#6a5a7a', robe2: '#4e4260', skin: '#c8a07a', hair: '#221a14', hat: 'futou', face: 'none', gear: 'ledger', build: 1.02, robeLong: 0.8, idle: 'ledger' },
  quarantine: { robe: '#3a3a4a', robe2: '#2a2a36', skin: '#c8a07a', hair: '#221a14', hat: 'wideHat', face: 'none', gear: 'lantern', build: 1.02, robeLong: 0.8, idle: 'watchman' },
  courtdoctor: { robe: '#4a4038', robe2: '#332c26', skin: '#d8c8b0', hair: '#221a14', hat: 'futou', face: 'none', gear: 'ledger', build: 1.0, robeLong: 0.9, idle: 'ledger' },
  plagueofficer: { robe: '#e8e6dc', robe2: '#c8c6bc', skin: '#d8c8b0', hair: '#221a14', hat: 'cap', face: 'mask', gear: 'sprayer', build: 1.0, robeLong: 0.8, idle: 'spray' },
  cadre2: { robe: '#4a4e42', robe2: '#3a3e34', skin: '#c8a07a', hair: '#221a14', hat: 'cap', face: 'none', gear: 'armband', build: 1.0, robeLong: 0.5, idle: 'wave' },
  communitydoc: { robe: '#eef0ec', robe2: '#d0d4cc', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'maskWhite', gear: 'phone', build: 1.0, robeLong: 0.6, idle: 'phone' },
  civil: { robe: '#4a4a52', robe2: '#3a3a42', skin: '#c8a07a', hair: '#221a14', hat: 'none', face: 'maskBlue', gear: 'phone', build: 1.0, robeLong: 0.55 },
  courier: { robe: '#d8a020', robe2: '#b88818', skin: '#c8a07a', hair: '#221a14', hat: 'helmetYellow', face: 'maskBlue', gear: 'box', build: 1.0, robeLong: 0.5 },
  sanitizer: { robe: '#eef0ec', robe2: '#d0d4cc', skin: '#d8c8b0', hair: '#221a14', hat: 'hood', face: 'maskWhite', gear: 'sprayer', build: 1.0, robeLong: 0.85 },
  stampede: { robe: '#7a6a52', robe2: '#5c4e3c', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'none', gear: 'none', build: 0.98, robeLong: 0.55 },
  plague: { robe: '#4a4038', robe2: '#332c26', skin: '#c8a07a', hair: '#221a14', hat: 'cloth', face: 'none', gear: 'none', build: 1.0, robeLong: 0.6 }
};
function buildHumanLegacy(kind, scale, cfgExtra) {
  const cfg = Object.assign({}, HUMAN_CFG[kind] || HUMAN_CFG.peasant, cfgExtra || {});
  const g = new THREE.Group();
  g.scale.setScalar(scale === undefined ? 1 : scale);
  const root = new THREE.Group();
  g.add(root);
  blobShadow(g, 0.36, 0.26);

  const y0 = 0.0;
  const legH = 0.72 * cfg.build;
  const torsoH = 0.52 * cfg.build;
  const skinM = cfg.skin;

  // 腿
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group();
    hip.position.set(s * 0.10, legH, 0);
    root.add(hip);
    partCapsule(hip, 0.075, 0.32, cfg.robe2, 0, -0.17, 0, 0, 0);
    const knee = new THREE.Group();
    knee.position.set(0, -0.34, 0);
    hip.add(knee);
    partCapsule(knee, 0.06, 0.3, cfg.robe2, 0, -0.15, 0, 0, 0);
  // 脚：鞋头收圆
    const foot = partBox(knee, 0.13, 0.09, 0.26, '#2e2822', 0, -0.32, 0.05, 0, 0, 0, 0.9);
    partBox(knee, 0.135, 0.06, 0.09, '#241f1a', 0, -0.345, 0.17, 0.15, 0, 0, 0.92);  // 鞋头
    partSphere(knee, 0.07, 0.06, 0.07, '#2e2822', 0, -0.28, 0.02, 0.9);              // 脚踝
    partSphere(knee, 0.065, 0.045, 0.05, '#2e2822', 0, -0.335, 0.18, 0.9);
    legs.push({ hip: hip, knee: knee });
  }
  // 躯干
  const torso = new THREE.Group();
  torso.position.y = legH;
  root.add(torso);
  const torsoMesh = mesh(gBox(), matFor(cfg.robe, 0.9), 0.33, torsoH, 0.22);
  torsoMesh.position.y = torsoH * 0.5;
  torso.add(torsoMesh);
  // 肩：用球体收圆，替掉原来的方肩
  for (const s of [-1, 1]) {
    partSphere(torso, 0.088, 0.072, 0.105, cfg.robe, s * 0.16, torsoH - 0.045, -0.005, 0.92);
  }
  // 领口
  partBox(torso, 0.2, 0.05, 0.16, cfg.robe2, 0, torsoH + 0.01, 0.03, 0, 0, 0, 0.9);
  // 腰带 / 衣襟
  partBox(torso, 0.38, 0.06, 0.26, cfg.robe2, 0, torsoH * 0.35, 0.002, 0, 0, 0, 0.9);
  partBox(torso, 0.06, 0.05, 0.03, '#c8a040', 0, torsoH * 0.35, 0.135, 0, 0, 0, 0.5);
  partBox(torso, 0.07, torsoH * 0.8, 0.02, cfg.robe2, 0.06, torsoH * 0.55, 0.125, 0, 0, 0.06, 0.9);
  // 长袍下摆
  let robeMesh = null;
  if (cfg.robeLong > 0.2) {
    const rh = legH * cfg.robeLong * 1.4;
    robeMesh = mesh(gTaper(0.66), matFor(cfg.robe, 0.92), 0.5, rh, 0.38);
    robeMesh.position.y = -rh * 0.42;
    torso.add(robeMesh);
    partBox(torso, 0.58, 0.04, 0.44, cfg.robe2, 0, -rh * 0.9, 0, 0, 0, 0, 0.9);
  }
  // 手臂
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(s * 0.235, torsoH - 0.06, 0);
    sh.rotation.z = s * 0.1;
    torso.add(sh);
    partCapsule(sh, 0.062, 0.24, cfg.robe, 0, -0.12, 0, 0, 0);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.25, 0);
    sh.add(elbow);
    partCapsule(elbow, 0.052, 0.22, cfg.robe, 0, -0.10, 0, 0, 0);
    const hand = partSphere(elbow, 0.055, 0.06, 0.05, skinM, 0, -0.22, 0, 0.85);
    // 三根手指与指节
    for (let f = 0; f < 3; f++) {
      partBox(elbow, 0.016, 0.052, 0.014, skinM, (f - 1) * 0.026, -0.268, 0.018, 0.12, 0, 0, 0.85);
      partSphere(elbow, 0.011, 0.011, 0.011, skinM, (f - 1) * 0.026, -0.243, 0.02, 0.8);
    }
    // 拇指与袖口
    partSphere(elbow, 0.022, 0.032, 0.022, skinM, s * -0.045, -0.205, 0.02, 0.85);
    partCyl(elbow, 0.058, 0.035, cfg.robe2, 0, -0.165, 0, 0, 0);
    arms.push({ sh: sh, elbow: elbow, hand: hand });
  }
  // 头颈
  const neck = partCyl(torso, 0.075, 0.12, skinM, 0, torsoH + 0.06, 0, 0, 0);
  const headG = new THREE.Group();
  headG.position.set(0, torsoH + 0.22, 0);
  torso.add(headG);
  partSphere(headG, 0.128, 0.145, 0.128, skinM, 0, 0.02, 0, 0.85);
  // 下颌与下巴
  partSphere(headG, 0.095, 0.07, 0.10, skinM, 0, -0.06, 0.02, 0.87);
  // 耳朵
  for (const s of [-1, 1]) {
    partSphere(headG, 0.026, 0.05, 0.035, skinM, s * 0.128, 0.015, -0.01, 0.9);
  }
  // 眉
  for (const s of [-1, 1]) {
    partBox(headG, 0.052, 0.014, 0.02, cfg.hair, s * 0.055, 0.078, 0.128, 0, 0, s * 0.12, 0.9);
  }
  // 鼻
  partBox(headG, 0.03, 0.05, 0.045, skinM, 0, 0.012, 0.138, 0.18, 0, 0, 0.8);
  // 五官
  for (const s of [-1, 1]) {
    partSphere(headG, 0.018, 0.02, 0.014, '#241c16', s * 0.055, 0.04, 0.128, 0.5);
    partSphere(headG, 0.045, 0.03, 0.02, '#c89080', s * 0.11, 0.005, 0.06, 0.8);
  }
  partBox(headG, 0.05, 0.018, 0.02, '#b87e6c', 0, -0.03, 0.132, 0, 0, 0, 0.6);
  // 颧骨、眉弓、下巴
  for (const s of [-1, 1]) {
    partSphere(headG, 0.042, 0.032, 0.03, skinM, s * 0.072, 0.042, 0.104, 0.85);
    partBox(headG, 0.062, 0.015, 0.028, skinM, s * 0.048, 0.074, 0.118, 0, 0, s * 0.14, 0.85);
    partSphere(headG, 0.02, 0.028, 0.016, '#b87e6c', s * 0.126, 0.014, -0.005, 0.9);
  }
  partSphere(headG, 0.052, 0.036, 0.032, skinM, 0, -0.108, 0.105, 0.85);
  partBox(headG, 0.05, 0.012, 0.014, '#a06a5a', 0, -0.078, 0.118, 0, 0, 0, 0.7);
  // 头发（不戴帽时有发顶与后发）
  if (!cfg.hat || cfg.hat === 'none') {
    partSphere(headG, 0.135, 0.125, 0.135, cfg.hair, 0, 0.045, -0.012, 0.92);
    partBox(headG, 0.16, 0.07, 0.07, cfg.hair, 0, -0.01, -0.115, 0.12, 0, 0, 0.92);
    partBox(headG, 0.03, 0.09, 0.03, cfg.hair, 0, -0.12, -0.13, 0.2, 0, 0, 0.9);
  }
  // 头发 / 帽
  const hatParts = [];
  function addHat() {
    if (cfg.hat === 'straw') {
      const rim = mesh(gCyl(), matFor('#c0a868', 0.95), 0.66, 0.035, 0.66);
      rim.position.y = 0.155; headG.add(rim);
      const c = mesh(gCone(), matFor('#c8b070', 0.95), 0.5, 0.22, 0.5);
      c.position.y = 0.26; headG.add(c);
      partSphere(headG, 0.2, 0.06, 0.2, '#b09a60', 0, 0.165, 0, 0.95);
      hatParts.push(rim, c);
    } else if (cfg.hat === 'futou') {
      partBox(headG, 0.26, 0.14, 0.24, '#1e1c1a', 0, 0.16, 0, 0, 0, 0, 0.9);
      partBox(headG, 0.05, 0.16, 0.18, '#1e1c1a', 0, 0.22, -0.14, 0.3, 0, 0, 0.9);
      const b = partBox(headG, 0.28, 0.05, 0.26, '#2a2824', 0, 0.10, 0, 0, 0, 0, 0.9); hatParts.push(b);
    } else if (cfg.hat === 'wideHat') {
      const brim = mesh(gCyl(), matFor('#26221e', 0.9), 0.62, 0.03, 0.62);
      brim.position.y = 0.14; headG.add(brim);
      const top = mesh(gCyl(), matFor('#26221e', 0.9), 0.3, 0.22, 0.3);
      top.position.y = 0.25; headG.add(top);
      hatParts.push(brim, top);
    } else if (cfg.hat === 'helmet') {
      const c = mesh(gCone(), matFor('#6a6258', 0.55, { metal: 0.4 }), 0.32, 0.22, 0.32);
      c.position.y = 0.20; headG.add(c);
      const ring = mesh(gCyl(), matFor('#4a443c', 0.6, { metal: 0.3 }), 0.32, 0.05, 0.32);
      ring.position.y = 0.11; headG.add(ring);
      partBox(headG, 0.06, 0.18, 0.06, '#8a2a20', 0, 0.3, 0, 0, 0, 0, 0.8);
      hatParts.push(c, ring);
    } else if (cfg.hat === 'hood') {
      const c = mesh(gSphere(), matFor(cfg.robe, 0.95), 0.34, 0.36, 0.34);
      c.position.set(0, 0.06, -0.02);
      headG.add(c); hatParts.push(c);
      partSphere(headG, 0.10, 0.115, 0.10, skinM, 0, 0.005, 0.06, 0.85);
    } else if (cfg.hat === 'cap') {
      const c = mesh(gSphere(), matFor('#3a3a34', 0.9), 0.3, 0.22, 0.3);
      c.position.y = 0.12; headG.add(c);
      const brim = partBox(headG, 0.31, 0.03, 0.15, '#2e2e28', 0, 0.11, 0.13, 0, 0, 0, 0.9);
      const band = mesh(gCyl(), matFor('#26262a', 0.9), 0.3, 0.035, 0.3);
      band.position.y = 0.09; headG.add(band);
      hatParts.push(c, brim, band);
    } else if (cfg.hat === 'cloth') {
      const c = mesh(gSphere(), matFor('#c8c0b0', 0.95), 0.28, 0.17, 0.28);
      c.position.y = 0.13; headG.add(c);
      partBox(headG, 0.3, 0.03, 0.06, '#b0a890', 0, 0.09, -0.1, 0.2, 0, 0, 0.95);
      hatParts.push(c);
    } else if (cfg.hat === 'felt') {
      const c = mesh(gSphere(), matFor('#4a4238', 0.95), 0.3, 0.22, 0.3);
      c.position.y = 0.12; headG.add(c);
      const brim = mesh(gCyl(), matFor('#4a4238', 0.95), 0.48, 0.03, 0.48);
      brim.position.y = 0.08; headG.add(brim);
      const band = mesh(gCyl(), matFor('#2e2a24', 0.95), 0.31, 0.04, 0.31);
      band.position.y = 0.1; headG.add(band);
      hatParts.push(c, brim, band);
    } else if (cfg.hat === 'helmetYellow') {
      const c = mesh(gSphere(), matFor('#e0a020', 0.6), 0.3, 0.2, 0.3);
      c.position.y = 0.14; headG.add(c);
      const brim = partBox(headG, 0.32, 0.03, 0.16, '#c08818', 0, 0.1, 0.13, 0, 0, 0, 0.7);
      hatParts.push(c, brim);
    } else {
      const hair = mesh(gSphere(), matFor(cfg.hair, 0.95), 0.27, 0.2, 0.27);
      hair.position.y = 0.07; headG.add(hair); hatParts.push(hair);
      if (kind === 'officer' || kind === 'merchant') partSphere(headG, 0.07, 0.06, 0.07, cfg.hair, 0, 0.19, -0.02, 0.95);
    }
  }
  addHat();
  // 脸（鸟嘴/口罩/护目镜）
  if (cfg.face === 'beak') {
    const beak = mesh(gCone(), matFor('#e8e4d8', 0.8), 0.13, 0.3, 0.13);
    beak.position.set(0, -0.01, 0.22);
    beak.rotation.x = Math.PI / 2;
    headG.add(beak);
    partSphere(headG, 0.03, 0.03, 0.03, '#2a2420', 0, -0.01, 0.35, 0.6);
  } else if (cfg.face === 'mask' || cfg.face === 'maskBlue' || cfg.face === 'maskWhite') {
    const col = cfg.face === 'maskBlue' ? '#a8c8e0' : '#f0f0ec';
    partBox(headG, 0.24, 0.15, 0.05, col, 0, -0.03, 0.12, 0, 0, 0, 0.95);
    partBox(headG, 0.03, 0.16, 0.02, col, -0.12, 0.02, 0.11, 0, 0, 0.3, 0.95);
    partBox(headG, 0.03, 0.16, 0.02, col, 0.12, 0.02, 0.11, 0, 0, -0.3, 0.95);
    if (cfg.face !== 'maskBlue') {
      partBox(headG, 0.2, 0.07, 0.03, '#cfe6f2', 0, 0.055, 0.13, 0, 0, 0, 0.4);
    }
  }
  // 随身物
  const gearG = new THREE.Group();
  torso.add(gearG);
  if (cfg.gear === 'pole') {
    partCyl(gearG, 0.025, 1.7, '#7a5c38', 0, 0.72, 0.16, 0, 1.35, 0.8);
    partCyl(gearG, 0.11, 0.2, '#8a7448', -0.55, 0.5, 0.16, 0, 0, 0.9);
    partCyl(gearG, 0.11, 0.2, '#8a7448', 0.55, 0.5, 0.16, 0, 0, 0.9);
  } else if (cfg.gear === 'spear') {
    const sp = partCyl(gearG, 0.018, 1.9, '#6a4a28', 0.3, 0.85, 0.05, 0, 0.06, 0.9);
    partBox(gearG, 0.05, 0.28, 0.02, '#c8c8c8', 0.33, 1.85, 0.05, 0, 0, 0.06, 0.4);
  } else if (cfg.gear === 'rifle') {
    partBox(gearG, 0.05, 0.08, 0.9, '#3a3430', 0.2, 0.55, 0.18, 0.3, 0, 0, 0.6);
    partBox(gearG, 0.05, 0.14, 0.26, '#6a4a2e', 0.2, 0.5, -0.12, 0.3, 0, 0, 0.9);
  } else if (cfg.gear === 'spade') {
    partCyl(gearG, 0.022, 1.2, '#7a5c38', 0.3, 0.35, 0.12, 0, 0.12, 0.9);
    partBox(gearG, 0.22, 0.26, 0.02, '#6a6a68', 0.33, -0.24, 0.12, 0, 0, 0.12, 0.5);
  } else if (cfg.gear === 'gong') {
    partCyl(gearG, 0.02, 1.4, '#6a4a28', 0.34, 0.6, 0.1, 0.2, 0.12, 0.9);
    const gm = mesh(gCyl(), matFor('#c8a040', 0.35, { metal: 0.7 }), 0.34, 0.03, 0.34);
    gm.position.set(0.42, 1.18, 0.16); gm.rotation.x = Math.PI / 2; gearG.add(gm);
    partBox(gearG, 0.04, 0.22, 0.04, '#5a4a34', 0.1, 0.45, 0.2, 0.4, 0, 0.2, 0.9);
  } else if (cfg.gear === 'stretcher') {
    partBox(gearG, 0.7, 0.04, 1.3, '#a89a88', 0, 0.6, 0.3, 0.3, 0, 0, 0.9);
    partBox(gearG, 0.05, 0.05, 1.5, '#6a5a44', -0.34, 0.58, 0.3, 0.3, 0, 0, 0.9);
    partBox(gearG, 0.05, 0.05, 1.5, '#6a5a44', 0.34, 0.58, 0.3, 0.3, 0, 0, 0.9);
  } else if (cfg.gear === 'saber') {
    partCyl(gearG, 0.02, 0.7, '#4a4238', 0.24, 0.1, 0.02, 0, 0.5, 0.5);
    partBox(gearG, 0.04, 0.5, 0.1, '#8a8a90', 0.34, -0.22, 0.02, 0, 0, 0.5, 0.3);
  } else if (cfg.gear === 'case') {
    partBox(gearG, 0.3, 0.22, 0.12, '#6a4a30', -0.3, 0.35, 0.16, 0, 0, 0, 0.9);
    partBox(gearG, 0.12, 0.03, 0.02, '#c8a040', -0.3, 0.46, 0.23, 0, 0, 0, 0.5);
  } else if (cfg.gear === 'armband') {
    partBox(gearG, 0.1, 0.1, 0.07, '#c83028', -0.24, 0.34, 0.06, 0, 0, 0, 0.9);
  } else if (cfg.gear === 'phone') {
    partBox(gearG, 0.08, 0.14, 0.02, '#1a1a1e', 0.18, 0.28, 0.16, 0.2, 0.3, 0, 0.4);
    partSphere(gearG, 0.03, 0.03, 0.02, '#5ac8ff', 0.18, 0.31, 0.17, 0.15);
  } else if (cfg.gear === 'box') {
    partBox(gearG, 0.42, 0.36, 0.32, '#d8a020', 0, 0.32, -0.2, 0, 0, 0, 0.9);
    partBox(gearG, 0.44, 0.06, 0.34, '#b88818', 0, 0.5, -0.2, 0, 0, 0, 0.9);
  } else if (cfg.gear === 'sprayer') {
    partBox(gearG, 0.26, 0.34, 0.2, '#c8d8c0', 0, 0.32, -0.2, 0, 0, 0, 0.8);
    partCyl(gearG, 0.03, 0.7, '#5a6060', 0.24, 0.1, 0.2, 0.6, 0.2, 0.6);
    partBox(gearG, 0.1, 0.08, 0.06, '#4a5050', 0.3, -0.16, 0.42, 0.6, 0, 0.2, 0.5);
  } else if (cfg.gear === 'bowl') {
    // 乞丐：破碗 + 打狗棒
    partCyl(gearG, 0.11, 0.07, '#8a7a5e', -0.3, 0.36, 0.22, 0.1, 0);
    partCyl(gearG, 0.02, 0.92, '#6a5236', 0.3, 0.42, 0.12, 0.06, 0.12);
  } else if (cfg.gear === 'rope') {
    // 收尸人：绳圈 + 拖板
    const rope = mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 12), matFor('#8a7a5a', 0.9), 1, 1, 1);
    rope.position.set(-0.3, 0.5, 0.1); rope.rotation.x = 1.1; gearG.add(rope);
    partBox(gearG, 0.34, 0.04, 1.0, '#6a5236', 0.1, 0.05, -0.6, 0, 0, 0, 0.95);
  } else if (cfg.gear === 'lantern') {
    // 更夫 / 检疫官：挑着的灯笼
    partCyl(gearG, 0.018, 0.72, '#5a4630', 0.28, 0.58, 0.12, 0.05, 0.18);
    partSphere(gearG, 0.1, 0.12, 0.1, '#efc766', 0.33, 0.9, 0.15, 0.55);
    partCyl(gearG, 0.03, 0.05, '#3a2c1e', 0.33, 1.01, 0.15, 0, 0);
    partCyl(gearG, 0.03, 0.05, '#3a2c1e', 0.33, 0.79, 0.15, 0, 0);
  } else if (cfg.gear === 'bucket') {
    // 淘粪工：扁担 + 两只桶
    partCyl(gearG, 0.025, 1.25, '#6a5236', 0, 0.62, 0.1, 0, 1.45);
    partCyl(gearG, 0.12, 0.2, '#4a3a28', -0.52, 0.34, 0.1, 0, 0);
    partCyl(gearG, 0.12, 0.2, '#4a3a28', 0.52, 0.34, 0.1, 0, 0);
  } else if (cfg.gear === 'sack') {
    // 拾荒者：背上的麻袋
    partSphere(gearG, 0.2, 0.26, 0.17, '#9a8a68', -0.28, 0.36, -0.22, 0.95);
    partCyl(gearG, 0.02, 0.46, '#6a5a3a', -0.28, 0.1, 0.06, 0.28, 0.12);
  } else if (cfg.gear === 'blanket') {
    // 露宿者：裹着的毯子
    partBox(gearG, 0.5, 0.52, 0.12, '#6a5a5a', 0, 0.34, 0.17, 0, 0, 0, 0.98);
    partBox(gearG, 0.46, 0.3, 0.1, '#5a4a4a', 0, 0.1, 0.2, 0, 0, 0, 0.98);
  } else if (cfg.gear === 'ledger') {
    // 粮商 / 医官：摊开的账本
    partBox(gearG, 0.3, 0.03, 0.22, '#8a6a3a', 0.02, 0.5, 0.2, -0.5, 0, 0);
    partBox(gearG, 0.28, 0.02, 0.2, '#e0d2ac', 0.02, 0.52, 0.2, -0.5, 0, 0);
  }
  const cue = partBox(g, 0.14, 0.14, 0.14, '#e03028', 0, 1.95, 0, 0, 0, 0, 0.6);
  cue.visible = false;

  const rig = {
    type: 'human', kind: kind, cfg: cfg, g: g, root: root, torso: torso, head: headG,
    legs: legs, arms: arms, robe: robeMesh, gear: gearG, cue: cue, t: Math.random() * 10, phase: 0
  };
  return rig;
}

/* =========================================================================
   机械（清扫车 / 无人机）
   ========================================================================= */
