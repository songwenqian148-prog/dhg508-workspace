'use strict';
/* =========================================================================
   陋巷纪年 · core/build-props —— 把墙/屋顶/道具/树木组装成 InstancedMesh
   ========================================================================= */
function buildProps() {
  const old = [wallMesh, roofMesh, propMesh, cylMesh, glowMesh, treeMesh, leafMesh, barkMesh, sackMesh, jarMesh, crateMesh, tileMesh, panMesh];
  for (const m of old) if (m) { scene.remove(m); if (m.geometry && m.geometry !== boxGeo && m.geometry !== wallGeo && m.geometry !== cylGeo && m.geometry !== glowGeo && m.geometry !== sphereGeo) m.geometry.dispose(); }
  wallMesh = roofMesh = propMesh = cylMesh = glowMesh = treeMesh = leafMesh = barkMesh = sackMesh = jarMesh = crateMesh = tileMesh = panMesh = null;

  wallList = []; roofList = []; propList = []; cylList = []; glowList = []; treeList = []; leafList = [];
  barkList = []; sackList = []; jarList = []; crateList = []; tileList = []; panList = [];
  wallIdxOf.fill(-1);
  roofIdx = 0;

  const era = ERAS[eraIdx];
  buildTileProps(era);
  buildDecorProps(era);
  buildSceneProps(era);
  buildHouseMeshes(era);
  // 房屋之外的独立墙体（城墙、事件墙）
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ti = idx(x, y);
    if (map[ti] === T.WALL && wallIdxOf[ti] < 0) {
      setWall(x, y, 1.72, era.pal.wall[(x * 3 + y) % era.pal.wall.length], -1);
    }
  }

  // ---- walls
  if (wallList.length) {
    wallMesh = new THREE.InstancedMesh(wallGeo, matWall, wallList.length);
    wallMats = [];
    for (let i = 0; i < wallList.length; i++) {
      const w = wallList[i];
      dummy.position.set(w.x, w.y, w.z);
      dummy.scale.set(1, w.h, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      wallMats.push(dummy.matrix.clone());
      wallMesh.setMatrixAt(i, dummy.matrix);
      wallMesh.setColorAt(i, tmpColor.set(w.c));
    }
    wallMesh.castShadow = true; wallMesh.receiveShadow = true;
    wallMesh.instanceMatrix.needsUpdate = true;
    if (wallMesh.instanceColor) wallMesh.instanceColor.needsUpdate = true;
    scene.add(wallMesh);
  }
  // ---- roofs
  if (roofList.length) {
    roofMesh = new THREE.InstancedMesh(boxGeo, matRoof, roofList.length);
    roofMats = [];
    for (let i = 0; i < roofList.length; i++) {
      const p = roofList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(p.rx, 0, p.rz);
      dummy.updateMatrix();
      roofMats.push(dummy.matrix.clone());
      roofMesh.setMatrixAt(i, dummy.matrix);
      roofMesh.setColorAt(i, tmpColor.set(p.c));
    }
    roofMesh.castShadow = true; roofMesh.receiveShadow = true;
    roofMesh.instanceMatrix.needsUpdate = true;
    if (roofMesh.instanceColor) roofMesh.instanceColor.needsUpdate = true;
    scene.add(roofMesh);
  }
  // ---- props
  if (propList.length) {
    propMesh = new THREE.InstancedMesh(boxGeo, matProp, propList.length);
    propMats = [];
    for (let i = 0; i < propList.length; i++) {
      const p = propList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.updateMatrix();
      propMats.push(dummy.matrix.clone());
      propMesh.setMatrixAt(i, dummy.matrix);
      propMesh.setColorAt(i, tmpColor.set(p.c));
    }
    propMesh.castShadow = true; propMesh.receiveShadow = true;
    propMesh.instanceMatrix.needsUpdate = true;
    if (propMesh.instanceColor) propMesh.instanceColor.needsUpdate = true;
    scene.add(propMesh);
  }
  // ---- cylinders
  if (cylList.length) {
    cylMesh = new THREE.InstancedMesh(cylGeo, matCyl, cylList.length);
    cylMats = [];
    for (let i = 0; i < cylList.length; i++) {
      const p = cylList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.h, p.r * 2);
      dummy.rotation.set(p.rx, 0, p.rz);
      dummy.updateMatrix();
      cylMats.push(dummy.matrix.clone());
      cylMesh.setMatrixAt(i, dummy.matrix);
      cylMesh.setColorAt(i, tmpColor.set(p.c));
    }
    cylMesh.castShadow = true; cylMesh.receiveShadow = true;
    cylMesh.instanceMatrix.needsUpdate = true;
    if (cylMesh.instanceColor) cylMesh.instanceColor.needsUpdate = true;
    scene.add(cylMesh);
  }
  // ---- 树干（树皮贴图）
  if (barkList.length) {
    barkMesh = new THREE.InstancedMesh(cylGeo, matBark, barkList.length);
    barkMats = [];
    for (let i = 0; i < barkList.length; i++) {
      const p = barkList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.h, p.r * 2);
      dummy.rotation.set(p.rx, 0, p.rz);
      dummy.updateMatrix();
      barkMats.push(dummy.matrix.clone());
      barkMesh.setMatrixAt(i, dummy.matrix);
      barkMesh.setColorAt(i, tmpColor.set(p.c));
    }
    barkMesh.castShadow = true; barkMesh.receiveShadow = true;
    barkMesh.instanceMatrix.needsUpdate = true;
    if (barkMesh.instanceColor) barkMesh.instanceColor.needsUpdate = true;
    scene.add(barkMesh);
  }
  // ---- 粮袋（麻袋贴图，压扁的球）
  if (sackList.length) {
    sackMesh = new THREE.InstancedMesh(gBlob(), matSack, sackList.length);
    sackMats = [];
    for (let i = 0; i < sackList.length; i++) {
      const p = sackList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2.1, p.r * 1.55, p.r * 1.9);
      dummy.rotation.set(0, p.ry, 0);
      dummy.updateMatrix();
      sackMats.push(dummy.matrix.clone());
      sackMesh.setMatrixAt(i, dummy.matrix);
      sackMesh.setColorAt(i, tmpColor.set(p.c));
    }
    sackMesh.castShadow = true; sackMesh.receiveShadow = true;
    sackMesh.instanceMatrix.needsUpdate = true;
    if (sackMesh.instanceColor) sackMesh.instanceColor.needsUpdate = true;
    scene.add(sackMesh);
  }
  // ---- 陶罐（车削）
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
  // ---- 瓦垄（半圆筒）
  if (tileList.length) {
    tileMesh = new THREE.InstancedMesh(tileGeo(6), matTile, tileList.length);
    tileMats = [];
    for (let i = 0; i < tileList.length; i++) {
      const p = tileList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.r * 2, p.len);
      dummy.rotation.set(p.rx, 0, p.rz || 0);
      dummy.updateMatrix();
      tileMats.push(dummy.matrix.clone());
      tileMesh.setMatrixAt(i, dummy.matrix);
      tileMesh.setColorAt(i, tmpColor.set(p.c));
    }
    tileMesh.castShadow = false; tileMesh.receiveShadow = true;  // 瓦垄不投影：屋顶本体已经投影了
    tileMesh.instanceMatrix.needsUpdate = true;
    if (tileMesh.instanceColor) tileMesh.instanceColor.needsUpdate = true;
    scene.add(tileMesh);
  }
  // ---- 板瓦（薄条）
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
  // ---- glow
  if (glowList.length) {
    glowMesh = new THREE.InstancedMesh(glowGeo, matGlow, glowList.length);
    glowMats = [];
    for (let i = 0; i < glowList.length; i++) {
      const p = glowList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(0, p.ry, 0);
      dummy.updateMatrix();
      glowMats.push(dummy.matrix.clone());
      glowMesh.setMatrixAt(i, dummy.matrix);
      glowMesh.setColorAt(i, tmpColor.set(p.c));
    }
    glowMesh.instanceMatrix.needsUpdate = true;
    if (glowMesh.instanceColor) glowMesh.instanceColor.needsUpdate = true;
    scene.add(glowMesh);
  }
  // ---- trees
  if (treeList.length) {
    treeMesh = new THREE.InstancedMesh(boxGeo, matTree, treeList.length);
    treeMats = [];
    for (let i = 0; i < treeList.length; i++) {
      const p = treeList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.rotation.set(0, p.ry, 0);
      dummy.updateMatrix();
      treeMats.push(dummy.matrix.clone());
      treeMesh.setMatrixAt(i, dummy.matrix);
      treeMesh.setColorAt(i, tmpColor.set(p.c));
    }
    treeMesh.castShadow = true; treeMesh.receiveShadow = true;
    treeMesh.instanceMatrix.needsUpdate = true;
    if (treeMesh.instanceColor) treeMesh.instanceColor.needsUpdate = true;
    scene.add(treeMesh);
  }
  // ---- foliage spheres
  if (leafList.length) {
    leafMesh = new THREE.InstancedMesh(sphereGeo, matLeaf, leafList.length);
    leafMats = [];
    for (let i = 0; i < leafList.length; i++) {
      const p = leafList[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.set(p.r * 2, p.r * 1.35, p.r * 2);
      dummy.rotation.set(0, i * 0.7, 0);
      dummy.updateMatrix();
      leafMats.push(dummy.matrix.clone());
      leafMesh.setMatrixAt(i, dummy.matrix);
      leafMesh.setColorAt(i, tmpColor.set(p.c));
    }
    leafMesh.castShadow = true; leafMesh.receiveShadow = true;
    leafMesh.instanceMatrix.needsUpdate = true;
    if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
    scene.add(leafMesh);
  }
  ghostWall = []; ghostProp = []; ghostRoof = []; ghostGlow = []; ghostTree = [];
}

/* ---------- 地形道具（粮堆、尸体、鼠夹…） ---------- */
