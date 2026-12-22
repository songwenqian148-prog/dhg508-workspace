'use strict';
/* =========================================================================
   陋巷纪年 · ui/map —— 小地图（地形底色 + 实体点）
   ========================================================================= */
(function () {
  const els = UI.els;
  const MINI_C = ['#070605', '#8a7a5e', '#6a4e34', '#2a2118', '#7a5c38', '#d8b04a', '#33566e', '#3a6a5a',
    '#6a625a', '#ff6a30', '#6a9a3a', '#c84038', '#a89888', '#8a6440', '#6a7078', '#2a5a2a',
    '#2f5a2f', '#8a6a42', '#7a5c3a'];
  const miniBase = document.createElement('canvas');
  miniBase.width = 138;
  miniBase.height = 138;
  const mbctx = miniBase.getContext('2d');
  function drawMiniBase() {
    mbctx.fillStyle = '#000';
    mbctx.fillRect(0, 0, 138, 138);
    const s = 138 / W;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = map[idx(x, y)];
      mbctx.fillStyle = MINI_C[t] || '#333';
      mbctx.fillRect(x * s, y * s, Math.ceil(s), Math.ceil(s));
    }
    // 房屋轮廓
    mbctx.strokeStyle = 'rgba(200,170,110,.25)';
    mbctx.lineWidth = 1;
    for (const r of houseRects) {
      mbctx.strokeRect(r.x0 * s, r.y0 * s, (r.x1 - r.x0 + 1) * s, (r.y1 - r.y0 + 1) * s);
    }
  }

  function drawMini() {
    const cv = els.mini;
    if (!cv) return;
    const c = cv.getContext('2d');
    c.drawImage(miniBase, 0, 0);
    const s = 138 / W;
    const dot = function (x, z, color, size) {
      c.fillStyle = color;
      c.fillRect(Math.floor(x * s - size / 2), Math.floor(z * s - size / 2), size, size);
    };
    for (const f of fires) dot(f.x + 0.5, f.y + 0.5, '#ff7a30', 3);
    for (const hp of hoardPickups) if (!hp.taken) dot(hp.x, hp.z, '#ffd86a', 3);
    for (const ev of activeEvents) if (!ev.witnessed) { dot(ev.x, ev.z, '#ffe9a8', 5); }
    for (const so of sonics) dot(so.x, so.z, '#40c8e8', 3);
    if (typeof fragmentPickups !== 'undefined') for (const fp of fragmentPickups) if (!fp.taken) dot(fp.x, fp.z, '#d9bf82', 3);
    for (const ct of cats) dot(ct.x, ct.z, '#e03028', 4);
    for (const h of humans) dot(h.x, h.z, '#7888e8', 4);
    for (const m of mechs) dot(m.x, m.z, '#e8e840', 5);
    if (droneObj) dot(droneObj.x, droneObj.z, '#ff5040', 5);
    for (const p of nest.pups) dot(p.x, p.z, '#e8a0b0', 3);
    if (partner) dot(partner.x, partner.z, '#c8e8ff', 3);
    if (typeof companion !== 'undefined' && companion) dot(companion.x + 0.5, companion.z + 0.5, '#ffd060', 6);
    if (typeof highborn !== 'undefined' && highborn) dot(highborn.x + 0.5, highborn.z + 0.5, '#a8d8a0', 6);
    if (nest.alive) dot(nest.tx + 0.5, nest.ty + 0.5, '#40c860', 5);
    if (player && player.alive) dot(player.x, player.z, '#ffffff', 5);
    // 视野圈
    c.strokeStyle = 'rgba(255,255,255,.14)';
    c.beginPath();
    c.arc(69, 69, 66, 0, 7);
    c.stroke();
  }

  UI.drawMiniBase = drawMiniBase;
  UI.drawMini = drawMini;
})();
