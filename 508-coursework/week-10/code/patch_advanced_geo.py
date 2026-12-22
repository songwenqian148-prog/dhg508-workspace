"""Wire the advanced geometry: jars, rounded crates, normal maps."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel: str, old: str, new: str, label: str, count: int = 1) -> None:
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


# 1) 常量与材质
patch("js/core/const.js",
      "let matBark, matSack;",
      "let matBark, matSack, matJar, matCrate;", "materials decl")
patch("js/core/const.js",
      "let sackList = [];      // 粮袋（麻袋）",
      "let sackList = [];      // 粮袋（麻袋）\nlet jarList = [];       // 陶罐 / 缸（车削）\nlet crateList = [];     // 木箱（圆角方块）", "lists decl")
patch("js/core/const.js",
      "barkMesh = null, sackMesh = null;",
      "barkMesh = null, sackMesh = null, jarMesh = null, crateMesh = null;", "mesh decl")
patch("js/core/const.js",
      "let sackMats = [];",
      "let sackMats = [];\nlet jarMats = [];\nlet crateMats = [];", "mat arrays")

# 2) 写入接口
patch("js/core/prop-emit.js",
      "function pushSack(x, y, z, r, c, opt) {",
      """function pushJar(x, y, z, r, h, c, opt) {
  const o = opt || {};
  jarList.push({ x: x, y: y, z: z, r: r, h: h, c: c, rx: o.rx || 0, rz: o.rz || 0 });
}
function pushCrate(x, y, z, sx, sy, sz, c, opt) {
  const o = opt || {};
  crateList.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, ry: o.ry || 0, c: c });
}
function pushSack(x, y, z, r, c, opt) {""", "push interfaces")

# 3) 组装：罐与圆角箱
patch("js/core/build-props.js",
      "  const old = [wallMesh, roofMesh, propMesh, cylMesh, glowMesh, treeMesh, leafMesh, barkMesh, sackMesh];",
      "  const old = [wallMesh, roofMesh, propMesh, cylMesh, glowMesh, treeMesh, leafMesh, barkMesh, sackMesh, jarMesh, crateMesh];",
      "reset list")
patch("js/core/build-props.js",
      "  wallMesh = roofMesh = propMesh = cylMesh = glowMesh = treeMesh = leafMesh = barkMesh = sackMesh = null;",
      "  wallMesh = roofMesh = propMesh = cylMesh = glowMesh = treeMesh = leafMesh = barkMesh = sackMesh = jarMesh = crateMesh = null;",
      "reset null")
patch("js/core/build-props.js",
      "  barkList = []; sackList = [];",
      "  barkList = []; sackList = []; jarList = []; crateList = [];", "reset arrays")
patch("js/core/build-props.js",
      "  // ---- glow",
      """  // ---- 陶罐（车削）
  if (jarList.length) {
    jarMesh = new THREE.InstancedMesh(jarGeo(16), matJar, jarList.length);
    jarMats = [];
    for (let i = 0; i < jarList.length; i++) {
      const p = jarList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.h, p.r * 2);
      dummy.rotation.set(p.rx, 0, p.rz);
      dummy.updateMatrix();
      jarMats.push(dummy.matrix.clone());
      jarMesh.setMatrixAt(i, dummy.matrix);
      jarMesh.setColorAt(i, tmpColor.set(p.c));
    }
    jarMesh.castShadow = true; jarMesh.receiveShadow = true;
    jarMesh.instanceMatrix.needsUpdate = true;
    if (jarMesh.instanceColor) jarMesh.instanceColor.needsUpdate = true;
    scene.add(jarMesh);
  }
  // ---- 圆角木箱
  if (crateList.length) {
    crateMesh = new THREE.InstancedMesh(boxySphereGeo(9, 18, 12), matCrate, crateList.length);
    crateMats = [];
    for (let i = 0; i < crateList.length; i++) {
      const p = crateList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(0, p.ry, 0);
      dummy.updateMatrix();
      crateMats.push(dummy.matrix.clone());
      crateMesh.setMatrixAt(i, dummy.matrix);
      crateMesh.setColorAt(i, tmpColor.set(p.c));
    }
    crateMesh.castShadow = true; crateMesh.receiveShadow = true;
    crateMesh.instanceMatrix.needsUpdate = true;
    if (crateMesh.instanceColor) crateMesh.instanceColor.needsUpdate = true;
    scene.add(crateMesh);
  }
  // ---- glow""", "build jar/crate meshes")

# 4) 木箱改用圆角箱
patch("js/core/tile-props.js",
      """      pushProp(cx, gy + 0.38, cz, 0.86, 0.76, 0.86, era.pal.crate ? era.pal.crate[0] : '#7a5c38', { ry: ((x * 7 + y * 3) % 4) * 0.08 });
      pushProp(cx, gy + 0.79, cz, 0.9, 0.08, 0.9, era.pal.crate ? (era.pal.crate[1] || era.pal.crate[0]) : '#8a6a42', {});
      pushProp(cx + 0.44, gy + 0.38, cz, 0.04, 0.7, 0.8, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});
      pushProp(cx, gy + 0.38, cz + 0.44, 0.8, 0.7, 0.04, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});""",
      """      pushCrate(cx, gy + 0.38, cz, 0.86, 0.76, 0.86, era.pal.crate ? era.pal.crate[0] : '#7a5c38', { ry: ((x * 7 + y * 3) % 4) * 0.08 });
      pushProp(cx, gy + 0.79, cz, 0.9, 0.08, 0.9, era.pal.crate ? (era.pal.crate[1] || era.pal.crate[0]) : '#8a6a42', {});
      pushProp(cx + 0.44, gy + 0.38, cz, 0.04, 0.7, 0.8, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});
      pushProp(cx, gy + 0.38, cz + 0.44, 0.8, 0.7, 0.04, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});""",
      "crate rounded")

# 5) 木桶 / 陶缸改用罐体（只换主体，盖沿仍是薄圆柱）
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.4 * s, pz, 0.28 * s, 0.8 * s, c, {});",
      "  pushJar(px, gy + 0.4 * s, pz, 0.3 * s, 0.8 * s, c, {});", "barrel 1")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.28 * s, pz, 0.26 * s, 0.56 * s, '#8a7452', {});",
      "  pushJar(px, gy + 0.28 * s, pz, 0.28 * s, 0.56 * s, '#8a7452', {});", "jar 2")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.4 * s, pz, 0.44 * s, 0.8 * s, '#a8945c', {});",
      "  pushJar(px, gy + 0.4 * s, pz, 0.46 * s, 0.8 * s, '#a8945c', {});", "vat 3")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.34 * s, pz, 0.34 * s, 0.6 * s, '#a05038', {});",
      "  pushJar(px, gy + 0.34 * s, pz, 0.36 * s, 0.6 * s, '#a05038', {});", "jar 4")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.3 * s, pz, 0.3 * s, 0.28 * s, '#7a6040', {});",
      "  pushJar(px, gy + 0.3 * s, pz, 0.32 * s, 0.28 * s, '#7a6040', {});", "jar 5")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 1.5 * s, pz, 0.45 * s, 1.2 * s, '#7a6a56', {});",
      "  pushJar(px, gy + 1.5 * s, pz, 0.47 * s, 1.2 * s, '#7a6a56', {});", "vat 6")
patch("js/core/prop-lib.js",
      "  pushCyl(px, gy + 0.16 * s, pz, 0.2 * s, 0.32 * s, '#8a6a4a', {});",
      "  pushJar(px, gy + 0.16 * s, pz, 0.22 * s, 0.32 * s, '#8a6a4a', {});", "jar 7")

# 6) 材质：法线贴图 + 陶土
patch("js/core/materials.js",
      "  matProp = withBump(matStd(makePlankTex(), 0.82, 0.03), 0.45);",
      """  matProp = withBump(matStd(makePlankTex(), 0.82, 0.03), 0.45);
  matProp.normalMap = normalFromCanvas(matProp.map.image, 1.6);
  matProp.normalScale = new THREE.Vector2(0.75, 0.75);""", "wood normal")
patch("js/core/materials.js",
      "  matWall = withBump(matStd(makeBrickTex(), 0.9, 0), 0.9);",
      """  matWall = withBump(matStd(makeBrickTex(), 0.9, 0), 0.9);
  matWall.normalMap = normalFromCanvas(matWall.map.image, 2.2);
  matWall.normalScale = new THREE.Vector2(0.9, 0.9);""", "wall normal")
patch("js/core/materials.js",
      "  matRoof = withBump(matStd(makeRoofTex(), 0.85, 0.02), 0.75);",
      """  matRoof = withBump(matStd(makeRoofTex(), 0.85, 0.02), 0.75);
  matRoof.normalMap = normalFromCanvas(matRoof.map.image, 2.0);
  matRoof.normalScale = new THREE.Vector2(0.8, 0.8);""", "roof normal")
patch("js/core/materials.js",
      "  matBark = withBump(matStd(makeBarkTex(), 0.95, 0), 0.6);",
      """  matBark = withBump(matStd(makeBarkTex(), 0.95, 0), 0.6);
  matJar = withBump(matStd(makeClayTex(), 0.9, 0.02), 0.3);
  matJar.normalMap = normalFromCanvas(matJar.map.image, 1.4);
  matJar.normalScale = new THREE.Vector2(0.6, 0.6);
  matCrate = matProp;""", "jar material")

# 7) 地面法线
patch("js/core/materials.js",
      "  matGround = withBump(matStd(groundMap, 0.95, 0), 0.55);",
      """  matGround = withBump(matStd(groundMap, 0.95, 0), 0.55);
  matGround.normalMap = normalFromCanvas(groundMap.image, 1.2);
  matGround.normalScale = new THREE.Vector2(0.55, 0.55);""", "ground normal")

# 8) 加载脚本
patch("index.html",
      '<script src="js/core/textures.js"></script>',
      '<script src="js/core/textures.js"></script>\n<script src="js/core/geo-advanced.js"></script>', "script tag")

print("done")
