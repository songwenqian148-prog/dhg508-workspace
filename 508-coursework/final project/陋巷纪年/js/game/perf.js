'use strict';
/* =========================================================================
   陋巷纪年 · game/perf —— 帧率计量与自适应分辨率

   玩家反馈掉帧。这里做三件事：
   1) 计量：FPS、帧耗时、draw calls、三角形数；
   2) 自适应分辨率：按帧率把 pixelRatio 在 0.6–1.25 之间缩放；
   3) 叠加层：?perf=1 或按 F3 显示。

   目标不是"锁 120 帧"，而是把每帧成本压到显示器刷新率撑得住：
   高刷屏（120/144 Hz）在分辨率降下来之后就能跑满。
   ========================================================================= */
let fpsSmooth = 60;
let frameMsSmooth = 16.7;
let resScale = 1;
let resCooldown = 0;
let perfVisible = false;
let perfEl = null;
let perfT = 0;
let lowTier = false;
let lowTierT = 0;
let perfWarm = 4;

const BASE_DPR = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 1.25);

function perfToggle(force) {
  perfVisible = force === undefined ? !perfVisible : !!force;
  if (!perfEl) {
    perfEl = document.createElement('div');
    perfEl.id = 'perfHud';
    perfEl.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:60;font:11px/1.5 Consolas,monospace;' +
      'color:#cfc2a8;background:rgba(12,9,6,.72);border:1px solid #4a3d27;padding:6px 9px;display:none;pointer-events:none';
    document.body.appendChild(perfEl);
  }
  perfEl.style.display = perfVisible ? 'block' : 'none';
}

function perfApplyScale(next) {
  resScale = clamp(next, 0.6, 1);
  try {
    renderer.setPixelRatio(BASE_DPR * resScale);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  } catch (e) { /* 渲染器还没建好 */ }
}

function perfFrame(dt, now) {
  const ms = Math.min(200, dt * 1000);
  // 指数平滑，避免抖动
  fpsSmooth += ((1000 / Math.max(ms, 0.01)) - fpsSmooth) * 0.08;
  frameMsSmooth += (ms - frameMsSmooth) * 0.08;

  // 每 1.2 秒调整一次分辨率
  resCooldown -= dt;
  if (resCooldown <= 0 && state === 'play') {
    resCooldown = 1.2;
    if (fpsSmooth < 50 && resScale > 0.6) perfApplyScale(resScale - 0.1);
    else if (fpsSmooth > 110 && resScale < 1) perfApplyScale(resScale + 0.05);
  }

  // 连续低帧率：降级（关阴影、降粒子），只降不升，避免来回抖
  if (perfWarm > 0) {
    perfWarm -= dt;   // 开局前几秒不计入，避免加载抖动误判
  } else if (!lowTier && state === 'play') {
    if (fpsSmooth < 40) lowTierT += dt; else lowTierT = Math.max(0, lowTierT - dt * 0.5);
    if (lowTierT > 3) {
      lowTier = true;
      try { renderer.shadowMap.enabled = false; } catch (e) { /* ignore */ }
      // 关掉法线贴图：低端机上这是每像素最贵的一项
      try {
        for (const m of [matGround, matWall, matProp, matRoof, matJar, matBark, matSack]) {
          if (m && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
        }
      } catch (e) { /* ignore */ }
      perfApplyScale(0.7);
      if (typeof toast === 'function') toast('帧率偏低：已关闭阴影并降低分辨率（F3 查看）', 'warn');
    }
  }

  if (perfVisible && perfEl) {
    perfT -= dt;
    if (perfT <= 0) {
      perfT = 0.25;
      const info = (typeof renderer !== 'undefined' && renderer.info) ? renderer.info.render : {};
      perfEl.textContent = 'FPS ' + fpsSmooth.toFixed(0) +
        ' · ' + frameMsSmooth.toFixed(1) + ' ms' +
        ' · scale ' + resScale.toFixed(2) +
        ' · calls ' + (info.calls || 0) +
        ' · tris ' + ((info.triangles || 0) / 1000).toFixed(0) + 'k';
    }
  }
  window.__perf = {
    fps: Math.round(fpsSmooth), ms: Math.round(frameMsSmooth * 10) / 10,
    scale: Math.round(resScale * 100) / 100,
    calls: (renderer.info && renderer.info.render.calls) || 0,
    tris: (renderer.info && renderer.info.render.triangles) || 0
  };
}

/* ?perf=1 直接打开，或运行时按 F3 */
if (typeof window !== 'undefined') {
  try {
    if (/[?&]perf=1/.test(window.location.search)) perfToggle(true);
  } catch (e) { /* ignore */ }
  window.addEventListener('keydown', function (e) {
    if (e.code === 'F3') { e.preventDefault(); perfToggle(); }
  });
}
