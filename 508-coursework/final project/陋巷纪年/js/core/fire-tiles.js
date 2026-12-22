'use strict';
/* =========================================================================
   陋巷纪年 · core/fire-tiles —— 起火、蔓延、熄灭、焦土、灯火闪动
   ========================================================================= */
function startFire(x, y) {
  if (!inMap(x, y)) return;
  if (fires.length >= 30) return;
  for (const f of fires) if (f.x === x && f.y === y) return;
  const t = getT(x, y);
  if (t === T.NEST && nest && nest.alive && nest.tx === x && nest.ty === y) destroyNest('被大火吞没');
  if ([T.GROUND, T.WOOD, T.DIRT, T.CORPSE, T.RUBBLE, T.PADDY, T.CRATE, T.BARRIER].indexOf(t) >= 0) {
    meta[idx(x, y)] |= 8;
    setT(x, y, T.FIRE);
    fires.push({ x: x, y: y, life: rand(6, 10), tick: 0.8 });
    fireBurst(x + 0.5, GROUND_Y + 0.2, y + 0.5, 10, 0);
    fireBurst(x + 0.5, GROUND_Y + 0.3, y + 0.5, 4, 1);
    if (Math.random() < 0.6) AudioSys.noise(0.22, 0.03, 700);
  }
}
function updateFires(dt) {
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i];
    f.life -= dt; f.tick -= dt;
    if (f.tick <= 0) {
      f.tick = 0.9;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const d of dirs) if (Math.random() < 0.05) startFire(f.x + d[0], f.y + d[1]);
    }
    if (f.life <= 0) {
      meta[idx(f.x, f.y)] |= 8; // 留下焦痕
      setT(f.x, f.y, T.RUBBLE);
      fireBurst(f.x + 0.5, GROUND_Y + 0.25, f.y + 0.5, 14, 1);
      for (let k = 0; k < 6; k++) spawnFireParticle(ss, f.x + 0.5, GROUND_Y + 0.4, f.y + 0.5, 2);
      fires.splice(i, 1);
    }
  }
}

/* ---------- 火焰发光动画 ---------- */
function updateGlowFlicker(t) {
  if (!glowMesh || !glowMesh.instanceColor) return;
  let dirty = false;
  for (let i = 0; i < glowList.length; i++) {
    const g = glowList[i];
    if (g.fire) {
      const f = 0.72 + 0.28 * Math.sin(t * 11 + i * 2.1) + 0.06 * Math.sin(t * 27 + i);
      glowMesh.setColorAt(i, tmpColor.setRGB(f, 0.38 * f + 0.06, 0.08 * f));
      dirty = true;
    } else if (g.torch) {
      const f = 0.8 + 0.2 * Math.sin(t * 7 + i * 1.7);
      glowMesh.setColorAt(i, tmpColor.setRGB(f, 0.6 * f, 0.24 * f));
      dirty = true;
    }
  }
  if (dirty) glowMesh.instanceColor.needsUpdate = true;
}

/* =========================================================================
   粒子
   ========================================================================= */
