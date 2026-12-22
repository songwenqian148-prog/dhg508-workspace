"""Add tile rows, eaves and rafters to every roof."""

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


# 1) 常量
patch("js/core/const.js",
      "let jarList = [];       // 陶罐 / 缸（车削）",
      "let jarList = [];       // 陶罐 / 缸（车削）\nlet tileList = [];      // 瓦垄（半圆筒）", "tile list")
patch("js/core/const.js",
      "let jarMats = [];",
      "let jarMats = [];\nlet tileMats = [];", "tile mats")
patch("js/core/const.js",
      "jarMesh = null, crateMesh = null;",
      "jarMesh = null, crateMesh = null, tileMesh = null;", "tile mesh decl")

# 2) 写入接口
patch("js/core/prop-emit.js",
      "function pushCrate(x, y, z, sx, sy, sz, c, opt) {",
      """function pushTile(x, y, z, len, rx, c, r) {
  tileList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, c: c, r: r || 0.055 });
}
function pushCrate(x, y, z, sx, sy, sz, c, opt) {""", "pushTile")

# 3) 组装
patch("js/core/build-props.js",
      "barkMesh, sackMesh, jarMesh, crateMesh];",
      "barkMesh, sackMesh, jarMesh, crateMesh, tileMesh];", "reset list")
patch("js/core/build-props.js",
      "jarMesh = crateMesh = null;",
      "jarMesh = crateMesh = tileMesh = null;", "reset null")
patch("js/core/build-props.js",
      "  barkList = []; sackList = []; jarList = []; crateList = [];",
      "  barkList = []; sackList = []; jarList = []; crateList = []; tileList = [];", "reset arrays")
patch("js/core/build-props.js",
      "  // ---- 圆角木箱",
      """  // ---- 瓦垄（半圆筒）
  if (tileList.length) {
    tileMesh = new THREE.InstancedMesh(tileGeo(6), matRoof, tileList.length);
    tileMats = [];
    for (let i = 0; i < tileList.length; i++) {
      const p = tileList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.r * 2, p.len);
      dummy.rotation.set(p.rx, 0, 0);
      dummy.updateMatrix();
      tileMats.push(dummy.matrix.clone());
      tileMesh.setMatrixAt(i, dummy.matrix);
      tileMesh.setColorAt(i, tmpColor.set(p.c));
    }
    tileMesh.castShadow = true; tileMesh.receiveShadow = true;
    tileMesh.instanceMatrix.needsUpdate = true;
    if (tileMesh.instanceColor) tileMesh.instanceColor.needsUpdate = true;
    scene.add(tileMesh);
  }
  // ---- 圆角木箱""", "build tile mesh")

# 4) 生成瓦垄、封檐板、椽子
old_roof = """    if (w >= d) {
      const half = d / 2 + over;
      const slope = Math.sqrt(half * half + rise * rise) + 0.06;
      const ang = Math.atan2(rise, half);
      addRoofBox(cx, baseY + rise / 2, cz - half / 2, w + 0.34, 0.12, slope, rc, -ang, 0, rk);
      addRoofBox(cx, baseY + rise / 2, cz + half / 2, w + 0.34, 0.12, slope, rc2, ang, 0, rk);
      addRoofBox(cx, baseY + rise + 0.05, cz, w + 0.4, 0.14, 0.26, rc2, 0, 0, rk);
      addRoofBox(r.x0 + 0.42, baseY + rise * 0.44, cz, 0.13, rise * 0.86, d * 0.56, era.pal.wood[0], 0, 0, rk);
      addRoofBox(r.x1 + 0.58, baseY + rise * 0.44, cz, 0.13, rise * 0.86, d * 0.56, era.pal.wood[0], 0, 0, rk);
    } else {
      const half = w / 2 + over;
      const slope = Math.sqrt(half * half + rise * rise) + 0.06;
      const ang = Math.atan2(rise, half);
      addRoofBox(cx - half / 2, baseY + rise / 2, cz, slope, 0.12, d + 0.34, rc, 0, ang, rk);
      addRoofBox(cx + half / 2, baseY + rise / 2, cz, slope, 0.12, d + 0.34, rc2, 0, -ang, rk);
      addRoofBox(cx, baseY + rise + 0.05, cz, 0.26, 0.14, d + 0.4, rc2, 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y0 + 0.42, w * 0.56, rise * 0.86, 0.13, era.pal.wood[0], 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y1 + 0.58, w * 0.56, rise * 0.86, 0.13, era.pal.wood[0], 0, 0, rk);
    }"""

new_roof = """    const tileC = era.pal.roof ? era.pal.roof[0] : '#6a3a26';
    const tileC2 = era.pal.roof ? (era.pal.roof[1] || era.pal.roof[0]) : '#7a4430';
    const woodC = era.pal.wood[0];
    if (w >= d) {
      const half = d / 2 + over;
      const slope = Math.sqrt(half * half + rise * rise) + 0.06;
      const ang = Math.atan2(rise, half);
      addRoofBox(cx, baseY + rise / 2, cz - half / 2, w + 0.34, 0.12, slope, rc, -ang, 0, rk);
      addRoofBox(cx, baseY + rise / 2, cz + half / 2, w + 0.34, 0.12, slope, rc2, ang, 0, rk);
      addRoofBox(cx, baseY + rise + 0.05, cz, w + 0.4, 0.14, 0.26, rc2, 0, 0, rk);
      addRoofBox(r.x0 + 0.42, baseY + rise * 0.44, cz, 0.13, rise * 0.86, d * 0.56, woodC, 0, 0, rk);
      addRoofBox(r.x1 + 0.58, baseY + rise * 0.44, cz, 0.13, rise * 0.86, d * 0.56, woodC, 0, 0, rk);
      // 瓦垄：沿宽度一根一根，从脊铺到檐
      for (let t = 0; t * 0.24 <= w + 0.2; t++) {
        const px = r.x0 + 0.08 + t * 0.24;
        if (px > r.x1 + 0.3) break;
        const tc = (t % 2) ? tileC : tileC2;
        pushTile(px, baseY + rise / 2 + 0.08, cz - half / 2, slope, -ang, tc);
        pushTile(px, baseY + rise / 2 + 0.08, cz + half / 2, slope, ang, tc);
        // 瓦当（檐口圆头）
        pushTile(px, baseY + 0.02, cz - half + 0.02, 0.1, -ang, tc, 0.07);
        pushTile(px, baseY + 0.02, cz + half - 0.02, 0.1, ang, tc, 0.07);
      }
      // 封檐板 + 椽子
      addRoofBox(cx, baseY - 0.02, cz - half + 0.02, w + 0.36, 0.1, 0.06, woodC, 0, 0, rk);
      addRoofBox(cx, baseY - 0.02, cz + half - 0.02, w + 0.36, 0.1, 0.06, woodC, 0, 0, rk);
      for (let t = 0; t * 0.52 <= w; t++) {
        const px = r.x0 + 0.26 + t * 0.52;
        if (px > r.x1 + 0.2) break;
        addRoofBox(px, baseY + 0.12, cz - half + 0.3, 0.055, 0.07, 0.62, woodC, -ang, 0, rk);
        addRoofBox(px, baseY + 0.12, cz + half - 0.3, 0.055, 0.07, 0.62, woodC, ang, 0, rk);
      }
    } else {
      const half = w / 2 + over;
      const slope = Math.sqrt(half * half + rise * rise) + 0.06;
      const ang = Math.atan2(rise, half);
      addRoofBox(cx - half / 2, baseY + rise / 2, cz, slope, 0.12, d + 0.34, rc, 0, ang, rk);
      addRoofBox(cx + half / 2, baseY + rise / 2, cz, slope, 0.12, d + 0.34, rc2, 0, -ang, rk);
      addRoofBox(cx, baseY + rise + 0.05, cz, 0.26, 0.14, d + 0.4, rc2, 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y0 + 0.42, w * 0.56, rise * 0.86, 0.13, woodC, 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y1 + 0.58, w * 0.56, rise * 0.86, 0.13, woodC, 0, 0, rk);
      for (let t = 0; t * 0.24 <= d + 0.2; t++) {
        const pz = r.y0 + 0.08 + t * 0.24;
        if (pz > r.y1 + 0.3) break;
        const tc = (t % 2) ? tileC : tileC2;
        pushTile(cx - half / 2, baseY + rise / 2 + 0.08, pz, slope, ang, tc);
        pushTile(cx + half / 2, baseY + rise / 2 + 0.08, pz, slope, -ang, tc);
        pushTile(cx - half + 0.02, baseY + 0.02, pz, 0.1, ang, tc, 0.07);
        pushTile(cx + half - 0.02, baseY + 0.02, pz, 0.1, -ang, tc, 0.07);
      }
      addRoofBox(cx - half + 0.02, baseY - 0.02, cz, 0.06, 0.1, d + 0.36, woodC, 0, 0, rk);
      addRoofBox(cx + half - 0.02, baseY - 0.02, cz, 0.06, 0.1, d + 0.36, woodC, 0, 0, rk);
      for (let t = 0; t * 0.52 <= d; t++) {
        const pz = r.y0 + 0.26 + t * 0.52;
        if (pz > r.y1 + 0.2) break;
        addRoofBox(cx - half + 0.3, baseY + 0.12, pz, 0.62, 0.07, 0.055, woodC, 0, ang, rk);
        addRoofBox(cx + half - 0.3, baseY + 0.12, pz, 0.62, 0.07, 0.055, woodC, 0, -ang, rk);
      }
    }"""

patch("js/core/house-meshes.js", old_roof, new_roof, "tiles + eaves + rafters")

# 5) 脚本顺序
patch("index.html",
      '<script src="js/core/geo-advanced.js"></script>',
      '<script src="js/core/geo-advanced.js"></script>\n<script src="js/core/roof-detail.js"></script>', "script tag")

print("done")
