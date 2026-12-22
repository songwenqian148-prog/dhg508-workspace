"""Richer face and fingers on the skinned human."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
p = GAME / "js" / "models" / "skinned-human.js"
t = p.read_text(encoding="utf-8")

old_hands = """  add(new THREE.SphereGeometry(0.055 * s, 8, 6), skinM, -0.245 * s, hipY + 0.02 * s, 0.01);"""
new_hands = """  add(new THREE.SphereGeometry(0.05 * s, 8, 6), skinM, -0.245 * s, hipY + 0.03 * s, 0.01);
  for (let f = 0; f < 4; f++) {
    add(new THREE.BoxGeometry(0.013 * s, 0.048 * s, 0.013 * s), skinM,
      -0.245 * s + (f - 1.5) * 0.017 * s, hipY + 0.0 * s, 0.018 * s, 0.12);
  }
  add(new THREE.BoxGeometry(0.014 * s, 0.036 * s, 0.014 * s), skinM, -0.205 * s, hipY + 0.035 * s, 0.02 * s, 0, 0, 0.5);"""
assert old_hands in t
t = t.replace(old_hands, new_hands, 1)

old_hands_r = """  add(new THREE.SphereGeometry(0.055 * s, 8, 6), skinM, 0.245 * s, hipY + 0.02 * s, 0.01);"""
new_hands_r = """  add(new THREE.SphereGeometry(0.05 * s, 8, 6), skinM, 0.245 * s, hipY + 0.03 * s, 0.01);
  for (let f = 0; f < 4; f++) {
    add(new THREE.BoxGeometry(0.013 * s, 0.048 * s, 0.013 * s), skinM,
      0.245 * s + (f - 1.5) * 0.017 * s, hipY + 0.0 * s, 0.018 * s, 0.12);
  }
  add(new THREE.BoxGeometry(0.014 * s, 0.036 * s, 0.014 * s), skinM, 0.205 * s, hipY + 0.035 * s, 0.02 * s, 0, 0, -0.5);"""
assert old_hands_r in t
t = t.replace(old_hands_r, new_hands_r, 1)

start = t.index("  // 五官")
end = t.index("  // 头发（帽子由 gear 处理）")
face = """  // 五官：眼窝、眼白、瞳孔、鼻梁、鼻头、唇、颧骨、下巴、耳
  const hy = neckY + 0.12 * s;
  for (const sx of [-1, 1]) {
    // 眉弓
    add(new THREE.BoxGeometry(0.052 * s, 0.016 * s, 0.026 * s), skinM, sx * 0.05 * s, hy + 0.052 * s, 0.1 * s, 0, 0, sx * 0.1);
    add(new THREE.BoxGeometry(0.046 * s, 0.011 * s, 0.014 * s), hair, sx * 0.05 * s, hy + 0.062 * s, 0.112 * s, 0, 0, sx * 0.14);
    // 眼窝 + 眼白 + 瞳孔 + 高光
    add(new THREE.SphereGeometry(0.021 * s, 8, 6), new THREE.Color('#a87862'), sx * 0.05 * s, hy + 0.026 * s, 0.1 * s);
    add(new THREE.SphereGeometry(0.015 * s, 8, 6), new THREE.Color('#efe6da'), sx * 0.05 * s, hy + 0.026 * s, 0.108 * s);
    add(new THREE.SphereGeometry(0.0075 * s, 6, 5), new THREE.Color('#241c16'), sx * 0.05 * s, hy + 0.026 * s, 0.119 * s);
    add(new THREE.SphereGeometry(0.003 * s, 4, 4), new THREE.Color('#ffffff'), sx * 0.052 * s, hy + 0.03 * s, 0.122 * s);
    // 颧骨与耳
    add(new THREE.SphereGeometry(0.03 * s, 6, 5), skinM, sx * 0.072 * s, hy + 0.008 * s, 0.088 * s);
    add(new THREE.SphereGeometry(0.021 * s, 6, 5), skinM, sx * 0.124 * s, hy + 0.012 * s, -0.004 * s, 0, 0, 0, 0.8, 2.0, 1.4);
  }
  // 鼻梁 + 鼻头 + 鼻孔
  add(new THREE.BoxGeometry(0.02 * s, 0.055 * s, 0.024 * s), skinM, 0, hy + 0.002 * s, 0.118 * s, 0.12);
  add(new THREE.SphereGeometry(0.02 * s, 8, 6), skinM, 0, hy - 0.02 * s, 0.128 * s);
  for (const sx of [-1, 1]) add(new THREE.SphereGeometry(0.006 * s, 4, 4), new THREE.Color('#8a5a4a'), sx * 0.012 * s, hy - 0.024 * s, 0.126 * s);
  // 唇与下巴
  add(new THREE.BoxGeometry(0.052 * s, 0.012 * s, 0.018 * s), new THREE.Color('#b3766a'), 0, hy - 0.058 * s, 0.115 * s);
  add(new THREE.BoxGeometry(0.05 * s, 0.008 * s, 0.014 * s), new THREE.Color('#7a4a44'), 0, hy - 0.068 * s, 0.118 * s);
  add(new THREE.BoxGeometry(0.046 * s, 0.012 * s, 0.016 * s), new THREE.Color('#b3766a'), 0, hy - 0.078 * s, 0.113 * s);
  add(new THREE.SphereGeometry(0.034 * s, 8, 6), skinM, 0, hy - 0.098 * s, 0.096 * s);
  add(new THREE.SphereGeometry(0.1 * s, 10, 6), skinM, 0, hy - 0.055 * s, 0.035 * s, 0, 0, 0, 1, 0.55, 1.05);
"""
t = t[:start] + face + t[end:]
p.write_text(t, encoding="utf-8", newline="")
print("face + fingers")
