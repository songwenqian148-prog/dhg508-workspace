'use strict';
/* =========================================================================
   陋巷纪年 · core/geo-advanced —— 更细的几何与法线

   原有的道具全是方块与圆柱，远看能认，近看是"积木"。
   这里加三样东西，成本都很低：

   1. boxySphere —— 圆角方块（把球面投影到超椭球），木箱、柜台不再是尖角；
   2. jarGeo —— 车削（Lathe）出的罐、缸、碗，有鼓腹、收口、翻沿；
   3. normalFromCanvas —— 从已有贴图生成法线贴图，火光照上去有凹凸。
   ========================================================================= */

/* 圆角方块：单位尺寸，实例缩放即可 */
function boxySphereGeo(power, seg, rings) {
  const geo = new THREE.SphereGeometry(0.5, seg || 16, rings || 10);
  const pos = geo.attributes.position;
  const p = power || 8;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const d = Math.pow(Math.pow(Math.abs(x), p) + Math.pow(Math.abs(y), p) + Math.pow(Math.abs(z), p), 1 / p) || 1;
    const s = 0.5 / d;
    pos.setXYZ(i, x * s, y * s, z * s);
  }
  geo.computeVertexNormals();
  return geo;
}

/* 车削罐：鼓腹 + 收口 + 翻沿，单位高度、半径 0.5 */
function jarGeo(seg) {
  const prof = [
    [0.00, 0.00], [0.30, 0.015], [0.40, 0.10], [0.50, 0.34],
    [0.47, 0.58], [0.33, 0.78], [0.30, 0.88], [0.38, 0.945],
    [0.38, 0.99], [0.00, 1.00]
  ];
  const pts = prof.map(function (q) { return new THREE.Vector2(q[0], q[1] - 0.5); });
  const geo = new THREE.LatheGeometry(pts, seg || 16);
  geo.computeVertexNormals();
  return geo;
}

/* 车削盆/碗：浅口，用于食盆与陶碗 */
function bowlGeo(seg) {
  const prof = [
    [0.00, 0.05], [0.24, 0.06], [0.44, 0.22], [0.50, 0.40],
    [0.46, 0.44], [0.38, 0.28], [0.20, 0.14], [0.00, 0.13]
  ];
  const pts = prof.map(function (q) { return new THREE.Vector2(q[0], q[1] - 0.25); });
  const geo = new THREE.LatheGeometry(pts, seg || 14);
  geo.computeVertexNormals();
  return geo;
}

/* 从画布生成法线贴图（Sobel） */
function normalFromCanvas(canvas, strength) {
  const w = canvas.width, h = canvas.height;
  const src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = new Uint8Array(w * h * 4);
  const k = strength || 2.2;
  function lum(x, y) {
    const xx = (x + w) % w, yy = (y + h) % h;
    const i = (yy * w + xx) * 4;
    return (src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11) / 255;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (lum(x + 1, y) - lum(x - 1, y)) * k;
      const dy = (lum(x, y + 1) - lum(x, y - 1)) * k;
      let nx = -dx, ny = -dy, nz = 1;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const i = (y * w + x) * 4;
      out[i] = ((nx / l) * 0.5 + 0.5) * 255;
      out[i + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      out[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      out[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/* 陶土贴图：斑驳的灰褐，给罐子用 */
function makeClayTex() {
  const t = texCanvas(128);
  t.g.fillStyle = 'rgb(198,190,172)'; t.g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 90; i++) {
    t.g.fillStyle = 'rgba(' + (140 + Math.random() * 60 | 0) + ',' + (132 + Math.random() * 56 | 0) + ',' + (118 + Math.random() * 50 | 0) + ',' + rand(0.04, 0.16) + ')';
    t.g.beginPath(); t.g.arc(Math.random() * 128, Math.random() * 128, rand(2, 12), 0, 7); t.g.fill();
  }
  for (let i = 0; i < 6; i++) {
    t.g.strokeStyle = 'rgba(110,104,92,.18)';
    t.g.lineWidth = 1;
    t.g.beginPath(); t.g.moveTo(0, rand(0, 128)); t.g.lineTo(128, rand(0, 128)); t.g.stroke();
  }
  noiz(t.g, 128, 128, 206, 16, 0.1);
  return finishTex(t.c);
}
