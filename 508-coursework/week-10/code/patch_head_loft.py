"""Replace the sphere head with a lofted head (jaw, cheeks, brow) + eyelids."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
p = GAME / "js" / "models" / "skinned-human.js"
t = p.read_text(encoding="utf-8")

# 1) 车削/放样工具
helper = '''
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
'''
anchor = "function buildSkinnedHuman(kind, scale, cfgExtra) {"
assert anchor in t
t = t.replace(anchor, helper + "\n" + anchor, 1)

# 2) 用放样头替换原来的两个球
old_head = """  add(new THREE.SphereGeometry(0.125 * s, 16, 12), skinM, 0, neckY + 0.12 * s, 0, 0, 0, 0, 1, 1.12, 1);
  add(new THREE.SphereGeometry(0.09 * s, 12, 8), skinM, 0, neckY + 0.07 * s, 0.02 * s);"""
new_head = """  // 头：11 个环放样，做出下颌、颧骨、眉弓、颅顶，而不是一个球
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
  }), 18), skinM, 0, neckY + 0.12 * s, 0);"""
assert old_head in t
t = t.replace(old_head, new_head, 1)

# 3) 眼睑与睫毛线（把眼白压进睑裂里）
old_eye = """    add(new THREE.SphereGeometry(0.003 * s, 4, 4), new THREE.Color('#ffffff'), sx * 0.052 * s, hy + 0.03 * s, 0.122 * s);"""
new_eye = """    add(new THREE.SphereGeometry(0.003 * s, 4, 4), new THREE.Color('#ffffff'), sx * 0.052 * s, hy + 0.03 * s, 0.122 * s);
    // 上睑与睫毛线
    add(new THREE.SphereGeometry(0.016 * s, 8, 5), skinM, sx * 0.05 * s, hy + 0.041 * s, 0.109 * s, 0, 0, 0, 1.05, 0.45, 0.6);
    add(new THREE.BoxGeometry(0.032 * s, 0.004 * s, 0.008 * s), new THREE.Color('#3a2a22'), sx * 0.05 * s, hy + 0.036 * s, 0.118 * s, 0, 0, sx * 0.08);"""
assert old_eye in t
t = t.replace(old_eye, new_eye, 1)

p.write_text(t, encoding="utf-8", newline="")
print("lofted head + eyelids")
