'use strict';
/* =========================================================================
   陋巷纪年 · core/terrain —— 地面/水面/城外大地网格
   ========================================================================= */
function buildTerrain() {
  if (groundMesh) { scene.remove(groundMesh); groundMesh.geometry.dispose(); groundMesh = null; }
  if (waterMesh) { scene.remove(waterMesh); waterMesh.geometry.dispose(); waterMesh = null; }
  const gPos = [], gCol = [], gUv = [], gIdx = [];
  const wPos = [], wCol = [], wUv = [], wIdx = [];
  let gv = 0, wv = 0;
  const era = ERAS[eraIdx];
  const tint = new THREE.Color();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = idx(x, y), t = map[i];
    if (t === T.EMPTY) continue;
    const c = tileColorFor(x, y, t);
    const noise = 0.985 + ((x * 37 + y * 61) % 11) * 0.0028;
    const px = x, pz = y;
    if (t === T.WATER) {
      const cp = c.clone().multiplyScalar(0.5);
      const base = wv;
      wPos.push(px, 0.04, pz, px + 1, 0.04, pz, px + 1, 0.04, pz + 1, px, 0.04, pz + 1);
      wCol.push(cp.r, cp.g, cp.b, cp.r, cp.g, cp.b, cp.r, cp.g, cp.b, cp.r, cp.g, cp.b);
      wUv.push(px, pz, px + 1, pz, px + 1, pz + 1, px, pz + 1);
      wIdx.push(base, base + 2, base + 1, base, base + 3, base + 2);
      wv += 4;
      // 水面
      const sc = c.clone().lerp(new THREE.Color(0xffffff), 0.26);
      const base2 = wv;
      wPos.push(px, 0.12, pz, px + 1, 0.12, pz, px + 1, 0.12, pz + 1, px, 0.12, pz + 1);
      wCol.push(sc.r, sc.g, sc.b, sc.r, sc.g, sc.b, sc.r, sc.g, sc.b, sc.r, sc.g, sc.b);
      wUv.push(px + 0.5, pz + 0.5, px + 1.5, pz + 0.5, px + 1.5, pz + 1.5, px + 0.5, pz + 1.5);
      wIdx.push(base2, base2 + 2, base2 + 1, base2, base2 + 3, base2 + 2);
      wv += 4;
      continue;
    }
    const base = gv;
    const r = c.r * noise, gg = c.g * noise, b = c.b * noise;
    gPos.push(px, GROUND_Y, pz, px + 1, GROUND_Y, pz, px + 1, GROUND_Y, pz + 1, px, GROUND_Y, pz + 1);
    gCol.push(r, gg, b, r, gg, b, r, gg, b, r, gg, b);
    const ox = (x % 4), oz = (y % 4);
    const uvS = 0.5;
    gUv.push((px + ox) * uvS, (pz + oz) * uvS, (px + 1 + ox) * uvS, (pz + oz) * uvS,
      (px + 1 + ox) * uvS, (pz + 1 + oz) * uvS, (px + ox) * uvS, (pz + 1 + oz) * uvS);
    gIdx.push(base, base + 2, base + 1, base, base + 3, base + 2);
    gv += 4;
  }
  groundGeo = new THREE.BufferGeometry();
  groundGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
  groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(gCol, 3));
  groundGeo.setAttribute('uv', new THREE.Float32BufferAttribute(gUv, 2));
  groundGeo.setIndex(gIdx);
  groundGeo.computeVertexNormals();
  groundMesh = new THREE.Mesh(groundGeo, matGround);
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // 城墙之外的大地，避免镜头看到「浮空岛」的黑边
  if (!outerMesh) {
    const og = new THREE.PlaneGeometry(W + 90, H + 90);
    og.rotateX(-Math.PI / 2);
    const ouv = og.attributes.uv;
    for (let i = 0; i < ouv.count; i++) ouv.setXY(i, ouv.getX(i) * ((W + 90) / 2), ouv.getY(i) * ((H + 90) / 2));
    ouv.needsUpdate = true;
    outerMesh = new THREE.Mesh(og, matOuter);
    outerMesh.position.set(W / 2, GROUND_Y - 0.04, H / 2);
    outerMesh.receiveShadow = true;
    scene.add(outerMesh);
  }

  if (wPos.length) {
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
    wg.setAttribute('color', new THREE.Float32BufferAttribute(wCol, 3));
    wg.setAttribute('uv', new THREE.Float32BufferAttribute(wUv, 2));
    wg.setIndex(wIdx);
    wg.computeVertexNormals();
    waterMesh = new THREE.Mesh(wg, matWater);
    waterMesh.receiveShadow = true;
    scene.add(waterMesh);
  }
}

/* ---------- 墙 / 屋顶 / 道具 ---------- */
