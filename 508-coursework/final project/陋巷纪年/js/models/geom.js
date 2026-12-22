'use strict';
/* =========================================================================
   陋巷纪年 · models/geom —— 几何体缓存、材质缓存、零件拼装、放样、投影
   ========================================================================= */
const MGEO = {};
function gSphere() { return MGEO.sphere || (MGEO.sphere = new THREE.SphereGeometry(0.5, 18, 14)); }
/* 低模球：麻袋、小道具用，面数约为 gSphere 的四分之一 */
function gBlob() { return MGEO.blob || (MGEO.blob = new THREE.SphereGeometry(0.5, 10, 7)); }
function gBox() { return MGEO.box || (MGEO.box = new THREE.BoxGeometry(1, 1, 1)); }
function gCyl() { return MGEO.cyl || (MGEO.cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 12)); }
/* 上窄下宽的「截锥」：长袍、裙摆、桶形物都用它，比直筒自然 */
function gTaper(ratio) {
  const key = 'taper' + ratio;
  return MGEO[key] || (MGEO[key] = new THREE.CylinderGeometry(0.5 * ratio, 0.5, 1, 12));
}
function gCone() { return MGEO.cone || (MGEO.cone = new THREE.ConeGeometry(0.5, 1, 14)); }
function gDisc() { return MGEO.disc || (MGEO.disc = new THREE.CircleGeometry(0.5, 18)); }
function gCapsule() {
  return MGEO.capsule || (MGEO.capsule = new THREE.CapsuleGeometry(0.5, 1, 6, 12));
}
let FUR_BUMP = null;
function furBump() {
  if (FUR_BUMP) return FUR_BUMP;
  const t = texCanvas(64);
  noiz(t.g, 64, 64, 220, 34, 0.35);
  for (let i = 0; i < 700; i++) {
    const x = Math.random() * 64, y = Math.random() * 64;
    t.g.strokeStyle = 'rgba(' + (170 + Math.random() * 60 | 0) + ',170,170,.35)';
    t.g.beginPath(); t.g.moveTo(x, y); t.g.lineTo(x + rand(-0.8, 0.8), y + rand(1.5, 3.5)); t.g.stroke();
  }
  const tex = new THREE.CanvasTexture(t.c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  FUR_BUMP = tex;
  return tex;
}
const MATS = {};
function matFor(color, rough, opt) {
  const key = color + '|' + (rough === undefined ? 0.88 : rough) + '|' + (opt && opt.emissive ? opt.emissive : '');
  if (MATS[key]) return MATS[key];
  const m = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color), roughness: rough === undefined ? 0.88 : rough,
    metalness: opt && opt.metal !== undefined ? opt.metal : 0.02
  });
  if (opt && opt.emissive) { m.emissive = new THREE.Color(opt.emissive); m.emissiveIntensity = opt.ei || 0.6; }
  MATS[key] = m;
  return m;
}
function mesh(geo, mat, sx, sy, sz) {
  const m = new THREE.Mesh(geo, mat);
  if (sx !== undefined) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  m.castShadow = true;
  return m;
}
function partBox(parent, w, h, d, color, x, y, z, rx, ry, rz, rough) {
  const m = mesh(gBox(), matFor(color, rough), w, h, d);
  m.position.set(x, y, z);
  if (rx) m.rotation.x = rx;
  if (ry) m.rotation.y = ry;
  if (rz) m.rotation.z = rz;
  parent.add(m);
  return m;
}
function partSphere(parent, rx, ry, rz, color, x, y, z, rough) {
  const m = mesh(gSphere(), matFor(color, rough), rx * 2, ry * 2, rz * 2);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function partCyl(parent, r, h, color, x, y, z, rx, rz, rough) {
  const m = mesh(gCyl(), matFor(color, rough), r * 2, h, r * 2);
  m.position.set(x, y, z);
  if (rx) m.rotation.x = rx;
  if (rz) m.rotation.z = rz;
  parent.add(m);
  return m;
}
function partCapsule(parent, r, h, color, x, y, z, rx, rz) {
  const m = mesh(gCapsule(), matFor(color), r * 2, h, r * 2);
  m.position.set(x, y, z);
  if (rx) m.rotation.x = rx;
  if (rz) m.rotation.z = rz;
  parent.add(m);
  return m;
}
function blobShadow(parent, r, op) {
  const m = new THREE.Mesh(gDisc(), new THREE.MeshBasicMaterial({
    color: 0x000000, transparent: true, opacity: op === undefined ? 0.3 : op, depthWrite: false
  }));
  m.rotation.x = -Math.PI / 2;
  m.scale.set(r * 2, r * 2, 1);
  m.position.y = 0.012;
  parent.add(m);
  return m;
}

/* ---------- 平滑放样（用于躯干、头、尾） ---------- */
function makeLoft(rings, colTop, colBottom, radial) {
  const RN = radial || 14;
  const pos = [], col = [], idx = [];
  const cTop = new THREE.Color(colTop), cBot = new THREE.Color(colBottom);
  const tmp = new THREE.Color();
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let a = 0; a < RN; a++) {
      const ang = a / RN * Math.PI * 2;
      const sx = Math.sin(ang), cz = Math.cos(ang);
      // 腹部更亮：按竖直方向混合
      const v = clamp(0.5 - cz * 0.5, 0, 1); // cz=1 在下方? 使用局部 y 轴
      pos.push(Math.cos(ang) * ring.rx, ring.y + Math.sin(ang) * ring.ry, ring.z);
      const belly = clamp((Math.sin(ang) * -1) * 0.5 + 0.5, 0, 1);
      tmp.copy(cTop).lerp(cBot, belly * 0.9);
      // 细微毛色噪声
      const j = 0.94 + ((r * 7 + a * 3) % 5) * 0.022;
      col.push(tmp.r * j, tmp.g * j, tmp.b * j);
    }
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let a = 0; a < RN; a++) {
      const a2 = (a + 1) % RN;
      const i0 = r * RN + a, i1 = r * RN + a2, i2 = (r + 1) * RN + a2, i3 = (r + 1) * RN + a;
      idx.push(i0, i1, i2, i0, i2, i3);
    }
  }
  // 两端的封口
  const first = rings[0], last = rings[rings.length - 1];
  const ci0 = pos.length / 3;
  pos.push(0, first.y, first.z); col.push(cTop.r * 0.9, cTop.g * 0.9, cTop.b * 0.9);
  for (let a = 0; a < RN; a++) idx.push(ci0, (a + 1) % RN, a);
  const ci1 = pos.length / 3;
  pos.push(0, last.y, last.z); col.push(cTop.r, cTop.g, cTop.b);
  const base = (rings.length - 1) * RN;
  for (let a = 0; a < RN; a++) idx.push(ci1, base + a, base + (a + 1) % RN);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/* =========================================================================
   老鼠
   ========================================================================= */
