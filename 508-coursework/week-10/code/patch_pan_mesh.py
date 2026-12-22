"""Pan tiles get their own instanced mesh; corners get smaller."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel, old, new, label, count=1):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    p.write_text(t.replace(old, new, count), encoding="utf-8", newline="")
    print(f"  ok: {label}")


patch("js/core/const.js",
      "let tileList = [];      // 瓦垄（半圆筒）",
      "let tileList = [];      // 瓦垄（半圆筒）\nlet panList = [];       // 板瓦（平的条）", "pan list")
patch("js/core/const.js",
      "let tileMats = [];",
      "let tileMats = [];\nlet panMats = [];", "pan mats")
patch("js/core/const.js",
      "tileMesh = null;",
      "tileMesh = null, panMesh = null;", "pan mesh decl")

patch("js/core/prop-emit.js",
      "function pushCrate(x, y, z, sx, sy, sz, c, opt) {",
      """function pushPan(x, y, z, len, rx, rz, c) {
  panList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, rz: rz || 0, c: c });
}
function pushCrate(x, y, z, sx, sy, sz, c, opt) {""", "pushPan")

patch("js/core/build-props.js",
      "jarMesh, crateMesh, tileMesh];",
      "jarMesh, crateMesh, tileMesh, panMesh];", "reset list")
patch("js/core/build-props.js",
      "crateMesh = tileMesh = null;",
      "crateMesh = tileMesh = panMesh = null;", "reset null")
patch("js/core/build-props.js",
      "tileList = [];",
      "tileList = []; panList = [];", "reset arrays")
patch("js/core/build-props.js",
      "  // ---- 圆角木箱",
      """  // ---- 板瓦（薄条）
  if (panList.length) {
    panMesh = new THREE.InstancedMesh(boxGeo, matTile, panList.length);
    panMats = [];
    for (let i = 0; i < panList.length; i++) {
      const p = panList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(0.11, 0.026, p.len);
      dummy.rotation.set(p.rx, 0, p.rz);
      dummy.updateMatrix();
      panMats.push(dummy.matrix.clone());
      panMesh.setMatrixAt(i, dummy.matrix);
      panMesh.setColorAt(i, tmpColor.set(p.c));
    }
    panMesh.castShadow = false; panMesh.receiveShadow = true;
    panMesh.instanceMatrix.needsUpdate = true;
    if (panMesh.instanceColor) panMesh.instanceColor.needsUpdate = true;
    scene.add(panMesh);
  }
  // ---- 圆角木箱""", "build pan mesh")

# 板瓦改用 pushPan
patch("js/core/house-meshes.js",
      """              addRoofBox(cx + off, midY + 0.018, cz + side * midD,
                0.10, 0.026, len * 0.98, shade(tc), side * ang, 0, rk);""",
      """              pushPan(cx + off, midY + 0.018, cz + side * midD, len * 0.98, side * ang, 0, shade(tc));""",
      "pan A")
patch("js/core/house-meshes.js",
      """              addRoofBox(cx + side * midD, midY + 0.018, cz + off,
                len * 0.98, 0.026, 0.10, shade(tc), 0, -side * ang, rk);""",
      """              pushPan(cx + side * midD, midY + 0.018, cz + off, len * 0.98, 0, -side * ang, shade(tc));""",
      "pan B")

# 翼角收小：贴着檐角往上翘一点，不再像角
old_corner = """        for (let k = 0; k < 3; k++) {
          const f = k / 2;
          addRoofBox(ex + sx * f * 0.26, baseY + P[0].y + 0.08 + f * f * 0.44,
            ez + sz * f * 0.26,
            0.11, 0.08, 0.36, rc2,
            -sz * (0.22 + f * 0.55), sx * (0.22 + f * 0.55), rk);
        }"""
new_corner = """        for (let k = 0; k < 2; k++) {
          const f = k;
          addRoofBox(ex + sx * f * 0.16, baseY + P[0].y + 0.05 + f * 0.10,
            ez + sz * f * 0.16,
            0.24, 0.06, 0.14, rc2,
            -sz * (0.20 + f * 0.18), sx * (0.20 + f * 0.18), rk);
        }"""
patch("js/core/house-meshes.js", old_corner, new_corner, "smaller corners")

print("done")
