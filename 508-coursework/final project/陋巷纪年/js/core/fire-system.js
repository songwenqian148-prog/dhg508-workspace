'use strict';
/* =========================================================================
   陋巷纪年 · core/fire-system —— 火焰/火星/烟粒子池、火光点光源

   真实感的四个支点（不靠加粒子数）：
   1) 形状：每颗粒子自己旋转，火舌会摆、会翻，不像贴纸；
   2) 温度色：白热 → 亮黄 → 橙 → 暗红，按寿命推，而不是单一橙色；
   3) 风：全局风随时间缓慢改变，火苗整体偏，烟被吹斜；
   4) 光：火光点光源用多段噪声闪烁，颜色随强度偏暖/偏白。
   ========================================================================= */
const fs = { geo: null, pts: null, pos: null, col: null, size: null, alpha: null, ang: null, data: [], cursor: 0, max: 900 };
const ss = { geo: null, pts: null, pos: null, col: null, size: null, alpha: null, ang: null, data: [], cursor: 0, max: 300 };
const fireLights = [];

/* 全局风：每 8 秒左右换一次方向，强度不大，但足够让火苗偏向一边 */
let fireWind = { x: 0.22, z: 0.06, t: 0 };
function updateFireWind(dt) {
  fireWind.t += dt;
  fireWind.x = 0.26 * Math.sin(fireWind.t * 0.37) + 0.12 * Math.sin(fireWind.t * 1.7);
  fireWind.z = 0.18 * Math.cos(fireWind.t * 0.29) + 0.09 * Math.cos(fireWind.t * 2.3);
}

function initFireSystem(pool, max, additive, sprite) {
  pool.max = max;
  pool.geo = new THREE.BufferGeometry();
  pool.pos = new Float32Array(max * 3);
  pool.col = new Float32Array(max * 3);
  pool.size = new Float32Array(max);
  pool.alpha = new Float32Array(max);
  pool.ang = new Float32Array(max);
  pool.free = [];
  for (let i = max - 1; i >= 0; i--) pool.free.push(i);   // O(1) 取空闲槽
  for (let i = 0; i < max; i++) {
    pool.pos[i * 3 + 1] = -9999;
    pool.data.push({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, s0: 0.2, s1: 0.4, turb: 1,
      type: 0, t: 0, ang: 0, spin: 0, hot: 0 });
  }
  pool.geo.setAttribute('position', new THREE.BufferAttribute(pool.pos, 3));
  pool.geo.setAttribute('pcolor', new THREE.BufferAttribute(pool.col, 3));
  pool.geo.setAttribute('psize', new THREE.BufferAttribute(pool.size, 1));
  pool.geo.setAttribute('palpha', new THREE.BufferAttribute(pool.alpha, 1));
  pool.geo.setAttribute('pangle', new THREE.BufferAttribute(pool.ang, 1));
  pool.pts = new THREE.Points(pool.geo, fireShader(additive, sprite));
  pool.pts.frustumCulled = false;
  pool.pts.renderOrder = additive ? 4 : 3;
  scene.add(pool.pts);
}

function initFireParticles() {
  fireSprite = makeFireSprite();
  smokeSprite = makeSmokeSprite();
  initFireSystem(fs, 1200, true, fireSprite);
  initFireSystem(ss, 300, false, smokeSprite);
  for (let k = 0; k < 4; k++) {
    const l = new THREE.PointLight(0xff7a2a, 0, 11, 2);
    l.castShadow = false;
    scene.add(l);
    fireLights.push(l);
  }
}

function spawnFireParticle(pool, x, y, z, type) {
  // 空闲槽用栈维护，避免每颗粒子都扫一遍池子（原来最坏 1200 次/颗）
  let idx;
  if (pool.free && pool.free.length) idx = pool.free.pop();
  else {
    idx = pool.cursor;
    pool.cursor = (idx + 1) % pool.max;
  }
  const d = pool.data[idx];
  d.type = type;
  d.t = 0;
  d.ang = rand(0, Math.PI * 2);
  if (type === 0) {                 // 火舌
    d.max = rand(0.34, 0.78);
    d.vx = rand(-0.08, 0.08); d.vy = rand(1.5, 2.6); d.vz = rand(-0.08, 0.08);
    d.s0 = rand(0.34, 0.72); d.s1 = rand(0.04, 0.14);
    d.turb = 1.5; d.spin = rand(-2.4, 2.4); d.hot = Math.random() < 0.28 ? 1 : 0;
  } else if (type === 1) {          // 火星
    d.max = rand(0.9, 2.4);
    d.vx = rand(-0.75, 0.75); d.vy = rand(1.3, 3.1); d.vz = rand(-0.75, 0.75);
    d.s0 = rand(0.035, 0.075); d.s1 = rand(0.01, 0.03);
    d.turb = 2.4; d.spin = rand(-6, 6); d.hot = 1;
  } else if (type === 4) {          // 火体：大而软，构成整团火
    d.max = rand(0.5, 0.9);
    d.vx = rand(-0.04, 0.04); d.vy = rand(0.75, 1.35); d.vz = rand(-0.04, 0.04);
    d.s0 = rand(1.15, 1.7); d.s1 = rand(0.55, 0.95);
    d.turb = 0.5; d.spin = rand(-0.8, 0.8); d.hot = 0;
  } else if (type === 3) {          // 贴地热晕
    d.max = rand(0.35, 0.75);
    d.vx = rand(-0.05, 0.05); d.vy = rand(0.12, 0.3); d.vz = rand(-0.05, 0.05);
    d.s0 = rand(0.8, 1.2); d.s1 = rand(1.3, 2.1);
    d.turb = 0.25; d.spin = rand(-0.4, 0.4); d.hot = 0;
  } else {                          // 烟
    d.max = rand(2.0, 4.2);
    d.vx = rand(-0.16, 0.16); d.vy = rand(0.5, 0.95); d.vz = rand(-0.16, 0.16);
    d.s0 = rand(0.6, 1.0); d.s1 = rand(1.9, 3.4);
    d.turb = 0.55; d.spin = rand(-0.9, 0.9); d.hot = 0;
  }
  d.life = d.max;
  pool.pos[idx * 3] = x + rand(-0.12, 0.12);
  pool.pos[idx * 3 + 1] = y + rand(-0.03, 0.08);
  pool.pos[idx * 3 + 2] = z + rand(-0.12, 0.12);
}

/* 一处火每帧的吐烟量：大火更密、更高的火舌与更多火星 */
function fireEmitAt(cx, cz, strength) {
  const y = GROUND_Y + 0.14;
  const many = fires.length > 12;
  const n = (many ? 2 : 3) + (Math.random() < 0.5 ? 1 : 0);
  for (let k = 0; k < n; k++) spawnFireParticle(fs, cx, y, cz, 0);
  // 大颗的「火体」：变化慢、体积大，负责整团火的形状
  if (!many && Math.random() < 0.5) {
    spawnFireParticle(fs, cx, y + 0.12, cz, 0);
  }
  if (Math.random() < (many ? 0.22 : 0.85)) spawnFireParticle(fs, cx, y + 0.06, cz, 4);
  if (Math.random() < (many ? 0.10 : 0.6)) spawnFireParticle(fs, cx, y - 0.02, cz, 3);
  if (Math.random() < strength * (many ? 0.16 : 0.34)) spawnFireParticle(fs, cx, y + 0.42, cz, 1);
  if (Math.random() < strength * (many ? 0.12 : 0.18)) spawnFireParticle(ss, cx, y + 0.72, cz, 2);
}

function fireBurst(cx, cy, cz, n, kind) {
  for (let k = 0; k < n; k++) {
    spawnFireParticle(fs, cx, cy, cz, kind === 1 ? 1 : 0);
  }
}

function updateFirePool(pool, dt) {
  let any = false;
  const additive = pool === fs;
  for (let i = 0; i < pool.max; i++) {
    const d = pool.data[i];
    if (d.life <= 0) continue;
    d.life -= dt;
    d.t += dt;
    any = true;
    if (d.life <= 0) {
      pool.alpha[i] = 0;
      pool.pos[i * 3 + 1] = -9999;
      if (pool.free) pool.free.push(i);
      continue;
    }
    const k = 1 - d.life / d.max;          // 0 → 1 生命进度
    const windK = d.type === 2 ? 1.15 : 0.55;
    // 湍流 + 风：火苗向上时左右摆，烟被风推斜
    pool.pos[i * 3] += (d.vx + Math.sin(d.t * 6.1 + i * 0.7) * d.turb
      + fireWind.x * windK) * dt;
    pool.pos[i * 3 + 1] += d.vy * (d.type === 2 ? 1 : (1.05 - k * 0.5)) * dt;
    pool.pos[i * 3 + 2] += (d.vz + Math.cos(d.t * 5.3 + i * 1.3) * d.turb
      + fireWind.z * windK) * dt;
    // 浮力：火舌最先蹿、烟最慢
    d.vy += (d.type === 2 ? 0.05 : (d.type === 3 ? 0.1 : 0.75)) * dt;
    if (d.type === 0) d.vx *= (1 - dt * 1.3);
    if (d.type === 2) { d.vx *= (1 - dt * 0.25); d.vz *= (1 - dt * 0.25); }

    d.ang += d.spin * dt;
    pool.ang[i] = d.ang;

    // 体积：火舌先胀后缩，烟一直胀
    let sz;
    if (d.type === 2) sz = d.s0 + (d.s1 - d.s0) * Math.pow(k, 0.7);
    else if (d.type === 3) sz = d.s0 + (d.s1 - d.s0) * Math.sin(Math.min(1, k * 1.2) * Math.PI * 0.5);
    else sz = d.s0 + (d.s1 - d.s0) * Math.pow(k, 0.55);
    pool.size[i] = sz;

    let r, g, b, a;
    if (d.type === 0) {
      // 黑体近似：白黄 → 橙 → 暗红 → 熄
      const h = Math.max(0, 1 - k * (d.hot ? 2.0 : 1.5));
      r = 1.0;
      g = 0.35 + 0.6 * h;
      b = 0.06 + 0.72 * h * h;
      // 淡入快、淡出慢
      const fadeIn = Math.min(1, d.t * 14);
      a = fadeIn * Math.sin(Math.min(1, Math.pow(k, 0.55) * 1.12) * Math.PI) * 0.95;
    } else if (d.type === 1) {
      const h = Math.max(0, 1 - k * 1.4);
      r = 1.0; g = 0.30 + 0.62 * h; b = 0.06 + 0.5 * h * h;
      a = (1 - k) * (0.65 + 0.35 * Math.sin(d.t * 22 + i)) ;
    } else if (d.type === 4) {
      const h = Math.max(0, 1 - k * 1.1);
      r = 1.0; g = 0.42 + 0.34 * h; b = 0.10 + 0.22 * h * h;
      a = Math.sin(Math.pow(k, 0.8) * Math.PI) * 0.30;
    } else if (d.type === 3) {
      r = 1.0; g = 0.46 - 0.12 * k; b = 0.14 - 0.06 * k;
      a = Math.sin(k * Math.PI) * 0.20;
    } else {
      const gray = 0.26 + 0.30 * (1 - k);
      r = gray; g = gray * 0.97; b = gray * 0.95;
      a = Math.sin(k * Math.PI) * 0.38;
    }
    pool.col[i * 3] = r;
    pool.col[i * 3 + 1] = g;
    pool.col[i * 3 + 2] = b;
    pool.alpha[i] = a;
  }
  if (any) {
    pool.geo.attributes.position.needsUpdate = true;
    pool.geo.attributes.pcolor.needsUpdate = true;
    pool.geo.attributes.psize.needsUpdate = true;
    pool.geo.attributes.palpha.needsUpdate = true;
    pool.geo.attributes.pangle.needsUpdate = true;
  }
}

let fireCrackleT = 0;
function updateFireParticles(dt) {
  if (!fs.pts) return;
  updateFireWind(dt);
  for (const f of fires) {
    fireEmitAt(f.x + 0.5, f.y + 0.5, 1.6);
  }
  // 灯笼/火把的小火苗：位置带一点随机抖动，别在同一像素上闪
  for (let i = 0; i < glowList.length; i++) {
    const g = glowList[i];
    if (!g.torch && !g.fire) continue;
    if (dist2(g.x, g.z, camPos.x, camPos.z) > 22) continue;
    if ((i + (performance.now() * 0.001 | 0)) % 9 !== 0) continue;
    spawnFireParticle(fs, g.x + rand(-0.04, 0.04), g.y - g.sy * 0.3, g.z + rand(-0.04, 0.04), 0);
    if (Math.random() < 0.12) spawnFireParticle(ss, g.x, g.y + 0.1, g.z, 2);
  }
  updateFirePool(fs, dt);
  updateFirePool(ss, dt);
  updateFireLights();
  fireCrackleT -= dt;
  if (fireCrackleT <= 0 && fires.length) {
    fireCrackleT = rand(1.1, 2.6);
    if (player && fires.some(function (f) { return dist2(f.x, f.y, player.x, player.z) < 12; })) {
      AudioSys.noise(0.12, 0.022, 520);
    }
  }
}

function updateFireLights() {
  if (!fireLights.length) return;
  // 取离镜头最近的几处火，分配点光源
  const cx = camPos.x, cz = camPos.z;
  const arr = fires.map(function (f) {
    return { f: f, d: (f.x - cx) * (f.x - cx) + (f.y - cz) * (f.y - cz) };
  }).sort(function (a, b) { return a.d - b.d; });
  const now = performance.now() * 0.001;
  for (let i = 0; i < fireLights.length; i++) {
    const l = fireLights[i];
    if (i < arr.length && arr[i].d < 1200) {
      const f = arr[i].f;
      l.position.set(f.x + 0.5, GROUND_Y + 0.9, f.y + 0.5);
      // 三段不同频率叠加：慢的呼吸、中的跳动、快的抖动
      const slow = 0.5 + 0.5 * Math.sin(now * 2.1 + i * 2.3);
      const mid = 0.5 + 0.5 * Math.sin(now * 11.3 + i * 3.7);
      const fast = 0.5 + 0.5 * Math.sin(now * 27.9 + i * 1.1);
      const flick = 0.45 + 0.34 * mid + 0.16 * fast + 0.12 * slow;
      l.intensity = 26 * flick;
      // 越亮越偏黄白，越暗越偏红——和真实火焰一致
      const warm = 0.30 + 0.55 * flick;
      l.color.setRGB(1, warm, 0.10 + 0.30 * flick * flick);
      l.distance = 10 + 5 * flick;
    } else {
      l.intensity = 0;
    }
  }
}
