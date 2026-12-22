'use strict';
/* =========================================================================
   陋巷纪年 · core/particles —— 通用尘土/碎屑粒子
   ========================================================================= */
const PMAX = 360;
let pGeo = null, pPts = null, pVel = null, pLife = null;
function initParticles() {
  pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(PMAX * 3), col = new Float32Array(PMAX * 3);
  for (let i = 0; i < PMAX; i++) pos[i * 3 + 1] = -999;
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  pVel = new Float32Array(PMAX * 3); pLife = new Float32Array(PMAX);
  pPts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.13, vertexColors: true, sizeAttenuation: true }));
  pPts.frustumCulled = false;
  scene.add(pPts);
  initFireParticles();
}
function burst(x, y, z, hex, n, spd, up) {
  if (!pGeo) return;
  const col = new THREE.Color(hex);
  const pos = pGeo.attributes.position.array, cols = pGeo.attributes.color.array;
  let made = 0;
  for (let i = 0; i < PMAX && made < n; i++) {
    if (pLife[i] <= 0) {
      pLife[i] = rand(0.35, 0.95);
      pos[i * 3] = x + rand(-0.06, 0.06); pos[i * 3 + 1] = y; pos[i * 3 + 2] = z + rand(-0.06, 0.06);
      pVel[i * 3] = rand(-spd, spd); pVel[i * 3 + 1] = rand(up * 0.4, up); pVel[i * 3 + 2] = rand(-spd, spd);
      cols[i * 3] = col.r; cols[i * 3 + 1] = col.g; cols[i * 3 + 2] = col.b;
      made++;
    }
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}
function updateParticles(dt) {
  if (!pGeo) return;
  const pos = pGeo.attributes.position.array;
  let any = false;
  for (let i = 0; i < PMAX; i++) {
    if (pLife[i] > 0) {
      any = true; pLife[i] -= dt;
      if (pLife[i] <= 0) pos[i * 3 + 1] = -999;
      else {
        pos[i * 3] += pVel[i * 3] * dt;
        pos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
        pVel[i * 3 + 1] -= 2.6 * dt;
      }
    }
  }
  if (any) pGeo.attributes.position.needsUpdate = true;
}

/* =========================================================================
   音效
   ========================================================================= */
