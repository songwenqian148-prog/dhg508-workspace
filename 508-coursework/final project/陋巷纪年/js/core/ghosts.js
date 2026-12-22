'use strict';
/* =========================================================================
   陋巷纪年 · core/ghosts —— 遮挡处理（进屋/被墙挡住时隐藏挡视线的东西）
   ========================================================================= */
let ghostWall = [], ghostProp = [], ghostRoof = [], ghostGlow = [], ghostTree = [];
let ghostT = 0;
function restoreWall(i) { if (wallMesh && wallMats[i] && wallList[i]) wallMesh.setMatrixAt(i, wallMats[i]); }
function restoreRoof(i) { if (roofMesh && roofMats[i]) roofMesh.setMatrixAt(i, roofMats[i]); }
function restoreProp(i) { if (propMesh && propMats[i]) propMesh.setMatrixAt(i, propMats[i]); }
function restoreGlow(i) { if (glowMesh && glowMats[i]) glowMesh.setMatrixAt(i, glowMats[i]); }
function restoreTree(i) { if (treeMesh && treeMats[i]) treeMesh.setMatrixAt(i, treeMats[i]); }

function updateGhosts(dt) {
  if (!player || !wallMesh) return;
  ghostT -= dt;
  if (ghostT > 0) return;
  ghostT = 0.08;
  const oldW = ghostWall, oldP = ghostProp, oldR = ghostRoof, oldG = ghostGlow, oldT = ghostTree;
  ghostWall = []; ghostProp = []; ghostRoof = []; ghostGlow = []; ghostTree = [];
  const px = player.x, pz = player.z, py = (player.yv || 0) + 0.34;
  let inside = -1;
  for (let k = 0; k < houseRects.length; k++) {
    const r = houseRects[k];
    if (px > r.x0 - 0.1 && px < r.x1 + 1.1 && pz > r.y0 - 0.1 && pz < r.y1 + 1.1) { inside = k; break; }
  }
  const addWall = (ti) => { const wi = wallIdxOf[ti]; if (wi >= 0 && ghostWall.indexOf(wi) < 0) ghostWall.push(wi); };
  const addRoof = (i) => { if (ghostRoof.indexOf(i) < 0) ghostRoof.push(i); };
  if (inside >= 0) {
    const r = houseRects[inside];
    for (let x = r.x0; x <= r.x1; x++) { addWall(idx(x, r.y0)); addWall(idx(x, r.y1)); }
    for (let y = r.y0; y <= r.y1; y++) { addWall(idx(r.x0, y)); addWall(idx(r.x1, y)); }
    for (let i = 0; i < roofList.length; i++) if (roofList[i].house === inside) addRoof(i);
    for (let i = 0; i < propList.length; i++) if (propList[i].house === inside) ghostProp.push(i);
    for (let i = 0; i < glowList.length; i++) if (glowList[i].house === inside) ghostGlow.push(i);
  }
  // 相机到老鼠的射线，挡住就透明化
  const dx = camPos.x - px, dy = camPos.y - py, dz = camPos.z - pz;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
  const steps = Math.min(90, Math.ceil(dist / 0.2));
  for (let s = 3; s < steps; s++) {
    const t = s / steps;
    const sx = px + dx * t, sy = py + dy * t, sz = pz + dz * t;
    const tx = Math.floor(sx), tz = Math.floor(sz);
    if (inMap(tx, tz)) {
      const tt = map[idx(tx, tz)];
      if ((tt === T.WALL) && sy < GROUND_Y + 1.9) addWall(idx(tx, tz));
      if (tt === T.TREE && treeList.length) {
        // 树的方块不做遮挡，仅略微透明（省略）
      }
    }
    if (inside < 0) {
      for (let i = 0; i < propList.length; i++) {
        const p = propList[i];
        if (!p.oc || ghostProp.indexOf(i) >= 0) continue;
        if (Math.abs(sx - p.x) < p.sx / 2 && Math.abs(sz - p.z) < p.sz / 2 && sy > p.y - p.sy / 2 && sy < p.y + p.sy / 2) ghostProp.push(i);
      }
      for (let i = 0; i < roofList.length; i++) {
        const p = roofList[i];
        const hh = Math.max(p.sy, 0.2) / 2 + 0.12;
        if (Math.abs(sx - p.x) < p.sx / 2 && Math.abs(sz - p.z) < p.sz / 2 && sy > p.y - hh && sy < p.y + hh) addRoof(i);
      }
    }
  }
  for (const i of oldW) if (ghostWall.indexOf(i) < 0) restoreWall(i);
  for (const i of oldP) if (ghostProp.indexOf(i) < 0) restoreProp(i);
  for (const i of oldR) if (ghostRoof.indexOf(i) < 0) restoreRoof(i);
  for (const i of oldG) if (ghostGlow.indexOf(i) < 0) restoreGlow(i);
  for (const i of oldT) if (ghostTree.indexOf(i) < 0) restoreTree(i);
  for (const i of ghostWall) if (wallMesh) wallMesh.setMatrixAt(i, ZERO_M);
  for (const i of ghostProp) if (propMesh) propMesh.setMatrixAt(i, ZERO_M);
  for (const i of ghostRoof) if (roofMesh) roofMesh.setMatrixAt(i, ZERO_M);
  for (const i of ghostGlow) if (glowMesh) glowMesh.setMatrixAt(i, ZERO_M);
  if (oldW.length || oldP.length || oldR.length || oldG.length || ghostWall.length || ghostProp.length || ghostRoof.length || ghostGlow.length) {
    if (wallMesh) wallMesh.instanceMatrix.needsUpdate = true;
    if (propMesh) propMesh.instanceMatrix.needsUpdate = true;
    if (roofMesh) roofMesh.instanceMatrix.needsUpdate = true;
    if (glowMesh) glowMesh.instanceMatrix.needsUpdate = true;
    if (treeMesh) treeMesh.instanceMatrix.needsUpdate = true;
  }
}

/* =========================================================================
   火焰 / 光照 —— 粒子火焰 + 火星 + 烟 + 火光
   ========================================================================= */
