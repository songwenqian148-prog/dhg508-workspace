"""Fix tile colour (vertexColors trap) and spacing."""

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
      "matJar, matCrate;",
      "matJar, matCrate, matTile;", "matTile decl")

patch("js/core/materials.js",
      "  matCrate = matProp;",
      """  matCrate = matProp;
  // 瓦垄几何没有顶点色属性，必须关掉 vertexColors，否则会渲染成黑色
  matTile = new THREE.MeshStandardMaterial({
    map: makeRoofTex(), roughness: 0.86, metalness: 0.02, vertexColors: false
  });
  matTile.bumpMap = bumpFrom(matTile.map, 0.5);
  matTile.bumpScale = 0.5;
  matTile.normalMap = normalFromCanvas(matTile.map.image, 1.6);
  matTile.normalScale = new THREE.Vector2(0.7, 0.7);""", "matTile")

patch("js/core/build-props.js",
      "tileMesh = new THREE.InstancedMesh(tileGeo(6), matRoof, tileList.length);",
      "tileMesh = new THREE.InstancedMesh(tileGeo(6), matTile, tileList.length);", "use matTile")

# 瓦垄加宽、间距收窄，并沿屋面法线抬起
patch("js/core/house-meshes.js",
      "        pushTile(px, baseY + rise / 2 + 0.08, cz - half / 2, slope, -ang, tc);\n        pushTile(px, baseY + rise / 2 + 0.08, cz + half / 2, slope, ang, tc);",
      """        pushTile(px, baseY + rise / 2 + 0.075 * Math.cos(ang), cz - half / 2 + 0.075 * Math.sin(ang), slope, -ang, tc, 0.07);
        pushTile(px, baseY + rise / 2 + 0.075 * Math.cos(ang), cz + half / 2 - 0.075 * Math.sin(ang), slope, ang, tc, 0.07);""", "tiles width/offset A")
patch("js/core/house-meshes.js",
      "      for (let t = 0; t * 0.24 <= w + 0.2; t++) {",
      "      for (let t = 0; t * 0.2 <= w + 0.2; t++) {", "spacing A")
patch("js/core/house-meshes.js",
      "        const px = r.x0 + 0.08 + t * 0.24;",
      "        const px = r.x0 + 0.08 + t * 0.2;", "spacing A2")

patch("js/core/house-meshes.js",
      "        pushTile(cx - half / 2, baseY + rise / 2 + 0.08, pz, slope, ang, tc);\n        pushTile(cx + half / 2, baseY + rise / 2 + 0.08, pz, slope, -ang, tc);",
      """        pushTile(cx - half / 2 + 0.075 * Math.sin(ang), baseY + rise / 2 + 0.075 * Math.cos(ang), pz, slope, ang, tc, 0.07);
        pushTile(cx + half / 2 - 0.075 * Math.sin(ang), baseY + rise / 2 + 0.075 * Math.cos(ang), pz, slope, -ang, tc, 0.07);""", "tiles width/offset B")
patch("js/core/house-meshes.js",
      "      for (let t = 0; t * 0.24 <= d + 0.2; t++) {",
      "      for (let t = 0; t * 0.2 <= d + 0.2; t++) {", "spacing B")
patch("js/core/house-meshes.js",
      "        const pz = r.y0 + 0.08 + t * 0.24;",
      "        const pz = r.y0 + 0.08 + t * 0.2;", "spacing B2")

print("done")
