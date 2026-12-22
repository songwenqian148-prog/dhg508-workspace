'use strict';
/* =========================================================================
   陋巷纪年 · models/skinned-human —— 换一套建模方式：骨骼 + 蒙皮

   旧的做法是"一个部件一个 Mesh"：头、躯干、四肢、帽子各一个，
   动起来关节处会露出缝，人也占很多 draw call。

   新的做法：
   1. 一副 14 根骨骼的骨架（髋、脊、胸、颈、头、两臂、两腿）；
   2. 所有部件合成一个 BufferGeometry，每个顶点按到骨骼线段的距离自动分配
      两根骨骼的权重（距离的 6 次方，接近刚性但关节处会过渡）；
   3. 一个 SkinnedMesh、一个材质、一次 draw call。

   动画接口保持和旧 rig 一致（rig.arms[i].sh.rotation 等），所以 animate.js
   和 NPC 待机动作都不用改；只有 rig.torso.position 被代理掉——蒙皮模型不能
   像旧模型那样整体上下平移躯干。
   ========================================================================= */

const SKIN_MAT_CACHE = {};

function skinnedMaterial() {
  if (!SKIN_MAT_CACHE.m) {
    SKIN_MAT_CACHE.m = new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.92, metalness: 0.0
    });
  }
  return SKIN_MAT_CACHE.m;
}

/* 顶点到线段的距离 */
function segDist2(px, py, pz, ax, ay, az, bx, by, bz) {
  const abx = bx - ax, aby = by - ay, abz = bz - az;
  const apx = px - ax, apy = py - ay, apz = pz - az;
  const ab2 = abx * abx + aby * aby + abz * abz || 1e-6;
  let t = (apx * abx + apy * aby + apz * abz) / ab2;
  t = clamp(t, 0, 1);
  const dx = apx - abx * t, dy = apy - aby * t, dz = apz - abz * t;
  return dx * dx + dy * dy + dz * dz;
}


/* 环形放样：给一组同轴的椭圆环，连成一张封闭曲面（头、袍身都用它） */
function loftGeometry(rings, seg) {
  const pos = [], idx = [];
  for (let i = 0; i < rings.length; i++) {
    const r = rings[i];
    for (let k = 0; k <= seg; k++) {
      const a = k / seg * Math.PI * 2;
      pos.push(Math.cos(a) * r.rx, r.y, Math.sin(a) * r.rz + (r.z || 0));
    }
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let k = 0; k < seg; k++) {
      const a = i * (seg + 1) + k, b = a + 1, c = a + seg + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  // 两端封口
  const first = rings[0], last = rings[rings.length - 1];
  const c0 = pos.length / 3;
  pos.push(0, first.y, first.z || 0);
  const c1 = pos.length / 3;
  pos.push(0, last.y, last.z || 0);
  for (let k = 0; k < seg; k++) {
    idx.push(c0, k + 1, k);
    const base = (rings.length - 1) * (seg + 1);
    idx.push(c1, base + k, base + k + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildSkinnedHuman(kind, scale, cfgExtra, opts) {
  const skipHead = !!(opts && opts.skipHead);
  const cfg = Object.assign({}, HUMAN_CFG[kind] || HUMAN_CFG.peasant, cfgExtra || {});
  const s = (scale || 1) * (cfg.build || 1);
  const skinM = new THREE.Color(cfg.skin || '#c8a07a');
  const robe = new THREE.Color(cfg.robe || '#8a7350');
  const robe2 = new THREE.Color(cfg.robe2 || '#6e5a3e');
  const hair = new THREE.Color(cfg.hair || '#2a211a');
  const shoe = new THREE.Color('#2e2822');

  // ---- 骨架（位置是绑定姿态，单位：米） ----
  const hipY = 0.80 * s;
  const chestY = 1.20 * s;
  const neckY = 1.42 * s;
  const bones = [];
  function B(name, parent, x, y, z) {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    if (parent) parent.add(b);
    bones.push(b);
    return b;
  }
  const root = B('hips', null, 0, hipY, 0);
  const spine = B('spine', root, 0, 0.14 * s, 0);
  const chest = B('chest', spine, 0, 0.16 * s, 0);
  const neck = B('neck', chest, 0, 0.18 * s, 0);
  const head = B('head', neck, 0, 0.10 * s, 0);
  const shL = B('shL', chest, -0.235 * s, 0.06 * s, 0);
  const elL = B('elL', shL, 0, -0.26 * s, 0);
  const hdL = B('hdL', elL, 0, -0.24 * s, 0);
  const shR = B('shR', chest, 0.235 * s, 0.06 * s, 0);
  const elR = B('elR', shR, 0, -0.26 * s, 0);
  const hdR = B('hdR', elR, 0, -0.24 * s, 0);
  const hpL = B('hpL', root, -0.105 * s, 0, 0);
  const knL = B('knL', hpL, 0, -0.38 * s, 0);
  const ftL = B('ftL', knL, 0, -0.34 * s, 0);
  const hpR = B('hpR', root, 0.105 * s, 0, 0);
  const knR = B('knR', hpR, 0, -0.38 * s, 0);
  const ftR = B('ftR', knR, 0, -0.34 * s, 0);
  root.updateMatrixWorld(true);

  const bpos = bones.map(function (b) {
    const v = new THREE.Vector3();
    b.matrixWorld.decompose(v, new THREE.Quaternion(), new THREE.Vector3());
    return v;
  });
  // 每根骨骼的线段：自己到第一个子骨骼；叶子骨骼给一段短尾巴
  const segEnds = bones.map(function (b, i) {
    if (b.children.length && b.children[0].isBone) {
      const ci = bones.indexOf(b.children[0]);
      return bpos[ci].clone();
    }
    return bpos[i].clone().add(new THREE.Vector3(0, -0.12 * s, 0));
  });

  // ---- 几何部件 ----
  const parts = [];
  function add(geo, color, x, y, z, rx, ry, rz, sx, sy, sz) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0));
    const sc = new THREE.Vector3(sx || 1, sy || 1, sz || 1);
    m.compose(new THREE.Vector3(x || 0, y || 0, z || 0), q, sc);
    parts.push({ geo: geo, color: color, m: m });
  }
  function at(bone, geo, color, dy) {
    const p = bpos[bones.indexOf(bone)];
    add(geo, color, p.x, p.y + (dy || 0), p.z);
  }

  // 躯干：袍身（上窄下宽）+ 肩
  const torsoH = (chestY - hipY) + 0.24 * s;
  add(new THREE.CylinderGeometry(0.17 * s, 0.235 * s, torsoH, 12, 1), robe, 0, hipY + torsoH * 0.42, 0);
  add(new THREE.SphereGeometry(0.2 * s, 12, 8), robe, 0, chestY + 0.02 * s, 0, 0, 0, 0, 1.25, 0.7, 0.85);
  // 领口与衣襟
  add(new THREE.CylinderGeometry(0.1 * s, 0.19 * s, 0.16 * s, 12, 1, true), robe2, 0, neckY - 0.06 * s, 0);
  add(new THREE.BoxGeometry(0.03 * s, torsoH * 0.7, 0.02 * s), robe2, 0.06 * s, hipY + torsoH * 0.42, 0.14 * s, 0, 0, 0.06);
  // 腰带
  add(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.05 * s, 12), new THREE.Color('#3a3026'), 0, hipY + 0.12 * s, 0);
  // 长袍下摆
  if ((cfg.robeLong || 0) > 0.2) {
    const rh = 0.5 * s * (cfg.robeLong || 0.6) * 1.6;
    add(new THREE.CylinderGeometry(0.235 * s, 0.3 * s, rh, 12, 1, true), robe, 0, hipY - rh * 0.42, 0);
  }
  // 手臂
  add(new THREE.CapsuleGeometry(0.062 * s, 0.2 * s, 4, 8), robe, -0.235 * s, chestY - 0.06 * s, 0, 0, 0, 0.1);
  add(new THREE.CapsuleGeometry(0.052 * s, 0.18 * s, 4, 8), robe, -0.235 * s, chestY - 0.32 * s, 0);
  add(new THREE.SphereGeometry(0.05 * s, 8, 6), skinM, -0.245 * s, hipY + 0.03 * s, 0.01);
  for (let f = 0; f < 4; f++) {
    add(new THREE.BoxGeometry(0.013 * s, 0.048 * s, 0.013 * s), skinM,
      -0.245 * s + (f - 1.5) * 0.017 * s, hipY + 0.0 * s, 0.018 * s, 0.12);
  }
  add(new THREE.BoxGeometry(0.014 * s, 0.036 * s, 0.014 * s), skinM, -0.205 * s, hipY + 0.035 * s, 0.02 * s, 0, 0, 0.5);
  add(new THREE.CapsuleGeometry(0.062 * s, 0.2 * s, 4, 8), robe, 0.235 * s, chestY - 0.06 * s, 0, 0, 0, -0.1);
  add(new THREE.CapsuleGeometry(0.052 * s, 0.18 * s, 4, 8), robe, 0.235 * s, chestY - 0.32 * s, 0);
  add(new THREE.SphereGeometry(0.05 * s, 8, 6), skinM, 0.245 * s, hipY + 0.03 * s, 0.01);
  for (let f = 0; f < 4; f++) {
    add(new THREE.BoxGeometry(0.013 * s, 0.048 * s, 0.013 * s), skinM,
      0.245 * s + (f - 1.5) * 0.017 * s, hipY + 0.0 * s, 0.018 * s, 0.12);
  }
  add(new THREE.BoxGeometry(0.014 * s, 0.036 * s, 0.014 * s), skinM, 0.205 * s, hipY + 0.035 * s, 0.02 * s, 0, 0, -0.5);
  // 腿
  for (const sx of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.072 * s, 0.28 * s, 4, 8), robe2, sx * 0.105 * s, hipY - 0.2 * s, 0);
    add(new THREE.CapsuleGeometry(0.06 * s, 0.24 * s, 4, 8), robe2, sx * 0.105 * s, hipY - 0.55 * s, 0);
    add(new THREE.BoxGeometry(0.13 * s, 0.09 * s, 0.26 * s), shoe, sx * 0.105 * s, 0.045 * s, 0.05 * s);
    add(new THREE.BoxGeometry(0.135 * s, 0.05 * s, 0.09 * s), new THREE.Color('#241f1a'), sx * 0.105 * s, 0.035 * s, 0.16 * s);
  }
  // 脖子与头（真头部模型时跳过）
  if (!skipHead) {
  add(new THREE.CylinderGeometry(0.06 * s, 0.075 * s, 0.12 * s, 10), skinM, 0, neckY - 0.03 * s, 0);
  // 头：11 个环放样，做出下颌、颧骨、眉弓、颅顶，而不是一个球
  const headRings = [
    { y: -0.135, rx: 0.052, rz: 0.05, z: 0.0 },
    { y: -0.115, rx: 0.066, rz: 0.075, z: 0.008 },
    { y: -0.09, rx: 0.082, rz: 0.09, z: 0.012 },
    { y: -0.065, rx: 0.094, rz: 0.1, z: 0.012 },
    { y: -0.038, rx: 0.103, rz: 0.106, z: 0.008 },
    { y: -0.008, rx: 0.11, rz: 0.11, z: 0.002 },
    { y: 0.022, rx: 0.118, rz: 0.114, z: -0.002 },
    { y: 0.052, rx: 0.115, rz: 0.11, z: -0.006 },
    { y: 0.082, rx: 0.108, rz: 0.104, z: -0.01 },
    { y: 0.11, rx: 0.088, rz: 0.086, z: -0.012 },
    { y: 0.132, rx: 0.05, rz: 0.05, z: -0.012 }
  ];
  add(loftGeometry(headRings.map(function (r) {
    return { y: r.y * s, rx: r.rx * s, rz: r.rz * s, z: r.z * s };
  }), 18), skinM, 0, neckY + 0.12 * s, 0);
  // 五官：眼窝、眼白、瞳孔、鼻梁、鼻头、唇、颧骨、下巴、耳
  const hy = neckY + 0.12 * s;
  for (const sx of [-1, 1]) {
    // 眉弓
    add(new THREE.BoxGeometry(0.052 * s, 0.016 * s, 0.026 * s), skinM, sx * 0.05 * s, hy + 0.052 * s, 0.1 * s, 0, 0, sx * 0.1);
    add(new THREE.BoxGeometry(0.046 * s, 0.011 * s, 0.014 * s), hair, sx * 0.05 * s, hy + 0.062 * s, 0.112 * s, 0, 0, sx * 0.14);
    // 眼窝 + 眼白 + 瞳孔 + 高光
    add(new THREE.SphereGeometry(0.018 * s, 8, 6), new THREE.Color('#a87862'), sx * 0.05 * s, hy + 0.026 * s, 0.1 * s);
    add(new THREE.SphereGeometry(0.013 * s, 8, 6), new THREE.Color('#efe6da'), sx * 0.05 * s, hy + 0.026 * s, 0.108 * s);
    add(new THREE.SphereGeometry(0.0065 * s, 6, 5), new THREE.Color('#241c16'), sx * 0.05 * s, hy + 0.026 * s, 0.119 * s);
    add(new THREE.SphereGeometry(0.003 * s, 4, 4), new THREE.Color('#ffffff'), sx * 0.052 * s, hy + 0.03 * s, 0.122 * s);
    // 上睑与睫毛线
    add(new THREE.SphereGeometry(0.016 * s, 8, 5), skinM, sx * 0.05 * s, hy + 0.041 * s, 0.109 * s, 0, 0, 0, 1.05, 0.45, 0.6);
    add(new THREE.BoxGeometry(0.032 * s, 0.004 * s, 0.008 * s), new THREE.Color('#3a2a22'), sx * 0.05 * s, hy + 0.036 * s, 0.118 * s, 0, 0, sx * 0.08);
    // 颧骨与耳
    add(new THREE.SphereGeometry(0.026 * s, 6, 5), skinM, sx * 0.072 * s, hy + 0.008 * s, 0.088 * s);
    add(new THREE.SphereGeometry(0.021 * s, 6, 5), skinM, sx * 0.124 * s, hy + 0.012 * s, -0.004 * s, 0, 0, 0, 0.8, 2.0, 1.4);
  }
  // 鼻梁 + 鼻头 + 鼻孔
  add(new THREE.BoxGeometry(0.02 * s, 0.055 * s, 0.024 * s), skinM, 0, hy + 0.002 * s, 0.118 * s, 0.12);
  add(new THREE.SphereGeometry(0.017 * s, 8, 6), skinM, 0, hy - 0.02 * s, 0.126 * s);
  for (const sx of [-1, 1]) add(new THREE.SphereGeometry(0.006 * s, 4, 4), new THREE.Color('#8a5a4a'), sx * 0.012 * s, hy - 0.024 * s, 0.126 * s);
  // 唇与下巴
  add(new THREE.BoxGeometry(0.044 * s, 0.009 * s, 0.014 * s), new THREE.Color('#b3766a'), 0, hy - 0.058 * s, 0.112 * s);
  add(new THREE.BoxGeometry(0.04 * s, 0.005 * s, 0.012 * s), new THREE.Color('#7a4a44'), 0, hy - 0.068 * s, 0.114 * s);
  add(new THREE.BoxGeometry(0.04 * s, 0.009 * s, 0.013 * s), new THREE.Color('#b3766a'), 0, hy - 0.078 * s, 0.11 * s);
  add(new THREE.SphereGeometry(0.028 * s, 8, 6), skinM, 0, hy - 0.094 * s, 0.09 * s);
  add(new THREE.SphereGeometry(0.09 * s, 10, 6), skinM, 0, hy - 0.055 * s, 0.018 * s, 0, 0, 0, 1, 0.45, 1.05);
  // 头发（帽子由 gear 处理）
  if (!cfg.hat || cfg.hat === 'none') {
    add(new THREE.SphereGeometry(0.132 * s, 14, 10), hair, 0, neckY + 0.16 * s, -0.012 * s, 0, 0, 0, 1, 0.95, 1);
  }
  // 帽子
  if (cfg.hat === 'cap') add(new THREE.CylinderGeometry(0.13 * s, 0.135 * s, 0.08 * s, 12), new THREE.Color('#2a2a2e'), 0, neckY + 0.24 * s, 0);
  else if (cfg.hat === 'felt') add(new THREE.CylinderGeometry(0.16 * s, 0.17 * s, 0.09 * s, 12), new THREE.Color('#4a4438'), 0, neckY + 0.235 * s, 0);
  else if (cfg.hat === 'cloth') add(new THREE.SphereGeometry(0.135 * s, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.Color('#8a7a5e'), 0, neckY + 0.16 * s, 0);
  else if (cfg.hat === 'futou') add(new THREE.BoxGeometry(0.2 * s, 0.1 * s, 0.18 * s), new THREE.Color('#1e1c1a'), 0, neckY + 0.25 * s, 0);
  else if (cfg.hat === 'straw') add(new THREE.ConeGeometry(0.3 * s, 0.12 * s, 14), new THREE.Color('#b09a60'), 0, neckY + 0.26 * s, 0);
  }
  // 手持物
  if (cfg.gear === 'lantern') {
    add(new THREE.CylinderGeometry(0.014 * s, 0.014 * s, 0.7 * s, 6), new THREE.Color('#5a4630'), -0.34 * s, hipY + 0.16 * s, 0.08 * s, 0, 0, 0.12);
    add(new THREE.SphereGeometry(0.09 * s, 10, 8), new THREE.Color('#efc766'), -0.38 * s, hipY + 0.5 * s, 0.1 * s);
  } else if (cfg.gear === 'bowl') {
    add(new THREE.CylinderGeometry(0.1 * s, 0.06 * s, 0.06 * s, 10), new THREE.Color('#8a7a5e'), -0.3 * s, hipY + 0.06 * s, 0.16 * s);
    add(new THREE.CylinderGeometry(0.016 * s, 0.016 * s, 0.9 * s, 6), new THREE.Color('#6a5236'), 0.32 * s, hipY + 0.12 * s, 0.1 * s, 0, 0, 0.1);
  } else if (cfg.gear === 'sack') {
    add(new THREE.SphereGeometry(0.17 * s, 10, 8), new THREE.Color('#9a8a68'), -0.2 * s, hipY + 0.02 * s, -0.24 * s);
  } else if (cfg.gear === 'bucket') {
    add(new THREE.CylinderGeometry(0.02 * s, 0.02 * s, 1.2 * s, 6), new THREE.Color('#6a5236'), 0, hipY + 0.2 * s, 0.1 * s, 0, 0, 1.5);
    add(new THREE.CylinderGeometry(0.11 * s, 0.1 * s, 0.18 * s, 10), new THREE.Color('#4a3a28'), -0.5 * s, hipY - 0.06 * s, 0.1 * s);
    add(new THREE.CylinderGeometry(0.11 * s, 0.1 * s, 0.18 * s, 10), new THREE.Color('#4a3a28'), 0.5 * s, hipY - 0.06 * s, 0.1 * s);
  } else if (cfg.gear === 'ledger') {
    add(new THREE.BoxGeometry(0.26 * s, 0.03 * s, 0.2 * s), new THREE.Color('#e0d2ac'), 0.02 * s, hipY + 0.2 * s, 0.2 * s, -0.5);
  }

  // ---- 合并几何 + 自动权重 ----
  // 索引几何必须先展开，否则按顶点顺序读会把三角形连错（会炸成尖刺）
  for (const p of parts) {
    if (p.geo.index) {
      const flat = p.geo.toNonIndexed();
      p.geo.dispose();
      p.geo = flat;
    }
  }
  let vcount = 0;
  for (const p of parts) vcount += p.geo.attributes.position.count;
  const pos = new Float32Array(vcount * 3);
  const nor = new Float32Array(vcount * 3);
  const col = new Float32Array(vcount * 3);
  const skinIndex = new Uint16Array(vcount * 4);
  const skinWeight = new Float32Array(vcount * 4);
  let vo = 0;
  const v = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const p of parts) {
    const gp = p.geo.attributes.position;
    const gn = p.geo.attributes.normal;
    nm.getNormalMatrix(p.m);
    for (let i = 0; i < gp.count; i++) {
      v.set(gp.getX(i), gp.getY(i), gp.getZ(i)).applyMatrix4(p.m);
      pos[vo * 3] = v.x; pos[vo * 3 + 1] = v.y; pos[vo * 3 + 2] = v.z;
      v.set(gn.getX(i), gn.getY(i), gn.getZ(i)).applyMatrix3(nm).normalize();
      nor[vo * 3] = v.x; nor[vo * 3 + 1] = v.y; nor[vo * 3 + 2] = v.z;
      col[vo * 3] = p.color.r; col[vo * 3 + 1] = p.color.g; col[vo * 3 + 2] = p.color.b;
      // 只和"骨头上的邻居"混合：父子/兄弟，避免把左右手缝到一起
      let b1 = -1, d1 = 1e9;
      for (let bi = 0; bi < bones.length; bi++) {
        const a = bpos[bi], e = segEnds[bi];
        const d = segDist2(pos[vo * 3], pos[vo * 3 + 1], pos[vo * 3 + 2], a.x, a.y, a.z, e.x, e.y, e.z);
        if (d < d1) { d1 = d; b1 = bi; }
      }
      const neighbours = [];
      const bone = bones[b1];
      if (bone.parent && bone.parent.isBone) neighbours.push(bones.indexOf(bone.parent));
      for (const ch of bone.children) if (ch.isBone) neighbours.push(bones.indexOf(ch));
      let b2 = -1, d2 = 1e9;
      for (const ni of neighbours) {
        const a = bpos[ni], e = segEnds[ni];
        const d = segDist2(pos[vo * 3], pos[vo * 3 + 1], pos[vo * 3 + 2], a.x, a.y, a.z, e.x, e.y, e.z);
        if (d < d2) { d2 = d; b2 = ni; }
      }
      // 邻居太远就不混，免得关节外翻
      const blend = (b2 >= 0 && d2 < d1 * 6) ? 1 / (Math.pow(d2, 2.2) + 1e-6) : 0;
      const w1 = 1 / (Math.pow(d1, 2.2) + 1e-6);
      const ws = w1 + blend || 1;
      skinIndex[vo * 4] = b1; skinIndex[vo * 4 + 1] = (blend > 0 ? b2 : b1);
      skinIndex[vo * 4 + 2] = b1; skinIndex[vo * 4 + 3] = b1;
      skinWeight[vo * 4] = w1 / ws; skinWeight[vo * 4 + 1] = blend / ws;
      vo++;
    }
    p.geo.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(skinIndex, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(skinWeight, 4));
  geo.computeBoundingSphere();

  const mesh = new THREE.SkinnedMesh(geo, skinnedMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.add(root);
  mesh.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);

  const g = new THREE.Group();
  g.add(mesh);
  const cue = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xe03028 }));
  cue.position.y = 1.95 * s;
  cue.visible = false;
  g.add(cue);

  // 躯干代理：animate.js 会写 torso.position.y（绝对值），蒙皮模型不能照做
  const torsoProxy = {
    rotation: chest.rotation,
    position: { x: 0, y: 0.72, z: 0, set: function () {} }
  };

  const rig = {
    type: 'human', g: g, mesh: mesh, root: root, skeleton: skeleton,
    head: head, torso: torsoProxy, cue: cue, t: 0, phase: 0, cfg: cfg,
    arms: [
      { sh: shL, elbow: elL, hand: hdL },
      { sh: shR, elbow: elR, hand: hdR }
    ],
    legs: [
      { hip: hpL, knee: knL, foot: ftL },
      { hip: hpR, knee: knR, foot: ftR }
    ],
    robe: null
  };
  return rig;
}


/* 对外仍然是 buildHuman；出错时退回旧的拼装模型 */
function buildHuman(kind, scale, cfgExtra, opts) {
  // 蒙皮模型还在验证：默认用旧拼装，加 ?skin=1 才启用
  const noSkin = typeof location !== 'undefined' && /[?&]skin=0/.test(location.search || '');
  const useSkin = !noSkin;
  if (useSkin) {
    try {
      return buildSkinnedHuman(kind, scale, cfgExtra, opts);
    } catch (e) {
      if (typeof console !== 'undefined') console.warn('skinned human failed, fallback', e);
    }
  }
  return buildHumanLegacy(kind, scale, cfgExtra);
}
