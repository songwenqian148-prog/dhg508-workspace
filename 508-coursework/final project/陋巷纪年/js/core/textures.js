'use strict';
/* =========================================================================
   陋巷纪年 · core/textures —— 程序化贴图（土、石、砖、木、瓦、水、雪、沥青）
   ========================================================================= */
function texCanvas(n, m) {
  const c = document.createElement('canvas');
  c.width = n; c.height = m || n;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  return { c: c, g: g, w: c.width, h: c.height };
}
function finishTex(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.repeat.set(repeat, repeat);
  return t;
}
function noiz(g, w, h, base, amp, density) {
  // 以「乘性噪声」的方式叠加，保留已有花纹（砖缝、瓦片、木纹）
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const k = (amp || 20) / 255;
  const mean = (base === undefined ? 255 : base) / 255;
  const dens = density === undefined ? 0.06 : density;
  for (let i = 0; i < d.length; i += 4) {
    let f = mean * (1 + (Math.random() - 0.5) * k * 0.55);
    if (Math.random() < dens) f += (Math.random() < 0.5 ? -1 : 1) * k;
    d[i] = Math.max(0, Math.min(255, d[i] * f));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] * f));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] * f));
  }
  g.putImageData(img, 0, 0);
}

function makeGroundTex() { // 夯土路面：柔和色斑 + 细砾石 + 浅裂纹
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(196,196,196)';
  t.g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 70; k++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = rand(16, 68);
    const v = 150 + Math.random() * 90 | 0;
    t.g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rand(0.08, 0.2) + ')';
    t.g.beginPath(); t.g.ellipse(x, y, r, r * rand(0.6, 1.1), Math.random() * 3, 0, 7); t.g.fill();
  }
  for (let k = 0; k < 120; k++) { // 细砾石
    const x = Math.random() * 256, y = Math.random() * 256, r = rand(2.5, 9);
    t.g.fillStyle = 'rgba(70,70,70,.22)';
    t.g.beginPath(); t.g.ellipse(x + r * 0.2, y + r * 0.28, r, r * 0.6, 0.3, 0, 7); t.g.fill();
    const v = 150 + Math.random() * 80 | 0;
    t.g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rand(0.35, 0.7) + ')';
    t.g.beginPath(); t.g.ellipse(x, y, r, r * rand(0.55, 1), Math.random() * 3, 0, 7); t.g.fill();
    t.g.fillStyle = 'rgba(255,255,255,.16)';
    t.g.beginPath(); t.g.ellipse(x - r * 0.22, y - r * 0.25, r * 0.4, r * 0.25, 0, 0, 7); t.g.fill();
  }
  for (let k = 0; k < 14; k++) { // 浅裂纹
    t.g.strokeStyle = 'rgba(96,96,96,' + rand(0.18, 0.4) + ')';
    t.g.lineWidth = rand(0.9, 2.2);
    t.g.beginPath();
    let x = Math.random() * 256, y = Math.random() * 256;
    t.g.moveTo(x, y);
    for (let s = 0; s < 8; s++) { x += rand(-24, 24); y += rand(-24, 24); t.g.lineTo(x, y); }
    t.g.stroke();
  }
  noiz(t.g, 256, 256, 214, 14, 0.1);
  return finishTex(t.c);
}
function makeCobbleTex() { // 石板路
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(112,112,112)'; t.g.fillRect(0, 0, 256, 256);
  const cell = 64;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const v = 150 + Math.random() * 74 | 0;
    t.g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
    const px = x * cell + rand(3, 5), py = y * cell + rand(3, 5);
    t.g.beginPath();
    if (t.g.roundRect) t.g.roundRect(px, py, cell - rand(7, 10), cell - rand(7, 10), 10);
    else t.g.rect(px, py, cell - 9, cell - 9);
    t.g.fill();
    t.g.strokeStyle = 'rgba(60,60,60,.7)'; t.g.lineWidth = 2; t.g.stroke();
    t.g.fillStyle = 'rgba(255,255,255,.1)';
    t.g.fillRect(px + 8, py + 6, cell - 26, 5);
  }
  for (let k = 0; k < 160; k++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = rand(2, 7);
    const v = 100 + Math.random() * 90 | 0;
    t.g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.45)';
    t.g.beginPath(); t.g.ellipse(x, y, r, r * 0.7, Math.random() * 3, 0, 7); t.g.fill();
  }
  noiz(t.g, 256, 256, 215, 18, 0.14);
  return finishTex(t.c);
}
function makeBrickTex() {
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(206,206,206)'; t.g.fillRect(0, 0, 256, 256);
  const bh = 32, bw = 64;
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * (bw / 2);
    for (let c = -1; c < 5; c++) {
      const v = 186 + Math.random() * 44 | 0;
      t.g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      t.g.fillRect(c * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
    }
    t.g.fillStyle = 'rgba(160,160,160,.65)';
    t.g.fillRect(0, row * bh, 256, 2);
  }
  noiz(t.g, 256, 256, 226, 18, 0.1);
  return finishTex(t.c);
}
function makePlankTex() {
  // 木箱板：宽板 + 板缝 + 铁钉 + 木纹，远看是箱子近看是木头
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(196,196,196)'; t.g.fillRect(0, 0, 256, 256);
  const rows = 4, rh = 256 / rows;
  for (let i = 0; i < rows; i++) {
    const v = 176 + Math.random() * 54;
    t.g.fillStyle = 'rgb(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ')';
    t.g.fillRect(0, i * rh, 256, rh - 3);
    // 木纹
    for (let k = 0; k < 10; k++) {
      t.g.strokeStyle = 'rgba(110,110,110,' + rand(0.08, 0.22) + ')';
      t.g.lineWidth = rand(0.6, 1.6);
      t.g.beginPath();
      const y0 = i * rh + rand(4, rh - 6);
      t.g.moveTo(0, y0);
      t.g.bezierCurveTo(70, y0 + rand(-6, 6), 180, y0 + rand(-6, 6), 256, y0 + rand(-4, 4));
      t.g.stroke();
    }
    // 木节
    if (Math.random() < 0.55) {
      const kx = rand(20, 236), ky = i * rh + rand(8, rh - 10);
      t.g.strokeStyle = 'rgba(96,96,96,.45)';
      for (let r = 2; r < 9; r += 2) {
        t.g.beginPath(); t.g.ellipse(kx, ky, r * 1.6, r, 0, 0, 7); t.g.stroke();
      }
    }
    // 板缝（下缘深色 + 上缘高光）
    t.g.fillStyle = 'rgba(60,60,60,.75)'; t.g.fillRect(0, i * rh + rh - 3, 256, 3);
    t.g.fillStyle = 'rgba(255,255,255,.16)'; t.g.fillRect(0, i * rh + rh - 5, 256, 1.5);
  }
  // 铁钉（四角）
  for (const [nx, ny] of [[14, 14], [242, 14], [14, 242], [242, 242]]) {
    t.g.fillStyle = 'rgba(70,70,74,.85)';
    t.g.beginPath(); t.g.arc(nx, ny, 4, 0, 7); t.g.fill();
    t.g.fillStyle = 'rgba(220,220,220,.5)';
    t.g.beginPath(); t.g.arc(nx - 1, ny - 1, 1.6, 0, 7); t.g.fill();
  }
  noiz(t.g, 256, 256, 214, 12, 0.08);
  return finishTex(t.c);
}

function makeBarkTex() {
  // 树皮：竖向沟槽 + 横向裂纹
  const t = texCanvas(128);
  t.g.fillStyle = 'rgb(186,186,186)'; t.g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * 128;
    const w = rand(2, 8);
    const v = 120 + Math.random() * 80 | 0;
    t.g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rand(0.25, 0.6) + ')';
    t.g.fillRect(x, 0, w, 128);
    t.g.fillStyle = 'rgba(60,60,60,' + rand(0.1, 0.3) + ')';
    t.g.fillRect(x + w, 0, 1.2, 128);
  }
  for (let i = 0; i < 40; i++) {
    t.g.strokeStyle = 'rgba(70,70,70,' + rand(0.15, 0.4) + ')';
    t.g.lineWidth = rand(0.6, 1.6);
    const y = Math.random() * 128;
    t.g.beginPath(); t.g.moveTo(Math.random() * 128, y);
    t.g.lineTo(Math.random() * 128, y + rand(-4, 4));
    t.g.stroke();
  }
  noiz(t.g, 128, 128, 196, 18, 0.14);
  return finishTex(t.c);
}

function makeSackTex() {
  // 麻袋：粗布纹 + 缝线
  const t = texCanvas(128);
  t.g.fillStyle = 'rgb(200,190,168)'; t.g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 128; i += 3) {
    t.g.strokeStyle = 'rgba(140,130,110,.35)';
    t.g.lineWidth = 1;
    t.g.beginPath(); t.g.moveTo(0, i); t.g.lineTo(128, i); t.g.stroke();
    t.g.beginPath(); t.g.moveTo(i, 0); t.g.lineTo(i, 128); t.g.stroke();
  }
  for (let i = 0; i < 8; i++) {
    t.g.strokeStyle = 'rgba(90,80,64,.4)';
    t.g.lineWidth = 2;
    const y = rand(10, 118);
    t.g.beginPath(); t.g.moveTo(0, y); t.g.lineTo(128, y - rand(0, 6)); t.g.stroke();
  }
  noiz(t.g, 128, 128, 208, 16, 0.12);
  return finishTex(t.c);
}
function makeRoofTex() {
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(206,206,206)'; t.g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) {
    for (let x = -1; x < 5; x++) {
      const v = 186 + Math.random() * 30 | 0;
      t.g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
      t.g.beginPath();
      const px = x * 64 + (y % 2) * 32, py = y * 64;
      if (t.g.roundRect) t.g.roundRect(px + 3, py + 4, 60, 56, 22); else t.g.rect(px + 3, py + 4, 60, 56);
      t.g.fill();
      t.g.strokeStyle = 'rgba(120,120,120,.55)'; t.g.lineWidth = 1.4; t.g.stroke();
      t.g.fillStyle = 'rgba(255,255,255,.14)';
      t.g.fillRect(px + 10, py + 8, 44, 3);
    }
  }
  noiz(t.g, 256, 256, 224, 14, 0.06);
  return finishTex(t.c);
}
function makeMetalTex() {
  const t = texCanvas(128);
  noiz(t.g, 128, 128, 205, 26, 0.12);
  for (let i = 0; i < 60; i++) {
    t.g.strokeStyle = 'rgba(' + (150 + Math.random() * 80 | 0) + ',150,150,.25)';
    t.g.beginPath(); t.g.moveTo(0, Math.random() * 128); t.g.lineTo(128, Math.random() * 128); t.g.stroke();
  }
  return finishTex(t.c);
}
function makeWaterTex() {
  const t = texCanvas(128);
  noiz(t.g, 128, 128, 230, 14, 0.05);
  for (let i = 0; i < 40; i++) {
    t.g.strokeStyle = 'rgba(255,255,255,' + rand(0.06, 0.2) + ')';
    t.g.lineWidth = rand(0.6, 2);
    t.g.beginPath();
    const y = Math.random() * 128;
    t.g.moveTo(0, y);
    t.g.bezierCurveTo(40, y + rand(-8, 8), 90, y + rand(-8, 8), 128, y);
    t.g.stroke();
  }
  return finishTex(t.c);
}
function makeSnowTex() {
  const t = texCanvas(256);
  noiz(t.g, 256, 256, 236, 14, 0.03);
  // 雪面的柔和起伏与颗粒
  for (let k = 0; k < 160; k++) {
    const x = Math.random() * 256, y = Math.random() * 256, r = rand(3, 16);
    const v = 220 + Math.random() * 35;
    t.g.fillStyle = 'rgba(' + (v | 0) + ',' + (v | 0) + ',' + (v | 0) + ',' + rand(0.05, 0.16) + ')';
    t.g.beginPath(); t.g.ellipse(x, y, r, r * 0.6, Math.random() * 3, 0, 7); t.g.fill();
  }
  for (let k = 0; k < 320; k++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    t.g.fillStyle = 'rgba(255,255,255,' + rand(0.3, 0.9) + ')';
    t.g.fillRect(x, y, 1, 1);
  }
  // 脚印与车辙的暗示
  for (let k = 0; k < 10; k++) {
    t.g.strokeStyle = 'rgba(170,180,190,' + rand(0.12, 0.28) + ')';
    t.g.lineWidth = rand(1, 3);
    t.g.beginPath();
    let x = Math.random() * 256, y = Math.random() * 256;
    t.g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += rand(-14, 14); y += rand(4, 20); t.g.lineTo(x, y); }
    t.g.stroke();
  }
  return finishTex(t.c);
}
function makeAsphaltTex() {
  const t = texCanvas(256);
  t.g.fillStyle = 'rgb(138,138,140)';
  t.g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 1100; k++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const v = 90 + Math.random() * 130 | 0;
    t.g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + rand(0.25, 0.7) + ')';
    t.g.fillRect(x, y, rand(1, 3), rand(1, 3));
  }
  for (let k = 0; k < 12; k++) {
    t.g.strokeStyle = 'rgba(40,40,44,' + rand(0.4, 0.75) + ')';
    t.g.lineWidth = rand(1.2, 3);
    t.g.beginPath();
    let x = Math.random() * 256, y = Math.random() * 256;
    t.g.moveTo(x, y);
    for (let s = 0; s < 7; s++) { x += rand(-26, 26); y += rand(-26, 26); t.g.lineTo(x, y); }
    t.g.stroke();
  }
  for (let k = 0; k < 5; k++) {
    t.g.fillStyle = 'rgba(60,60,64,.35)';
    t.g.beginPath(); t.g.arc(Math.random() * 256, Math.random() * 256, rand(8, 24), 0, 7); t.g.fill();
  }
  noiz(t.g, 256, 256, 200, 18, 0.14);
  return finishTex(t.c);
}
function makeFurTex() { // 用于体素角色的细腻毛发
  const t = texCanvas(64);
  noiz(t.g, 64, 64, 218, 24, 0.3);
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * 64, y = Math.random() * 64;
    t.g.strokeStyle = 'rgba(' + (160 + Math.random() * 80 | 0) + ',160,160,.25)';
    t.g.beginPath(); t.g.moveTo(x, y); t.g.lineTo(x + rand(-1, 1), y + rand(1, 3)); t.g.stroke();
  }
  return finishTex(t.c);
}

/* =========================================================================
   几何 / 材质
   ========================================================================= */
function shadeVerts(geo, bottom, top) {
  const pos = geo.attributes.position;
  const n = pos.count;
  const arr = new Float32Array(n * 3);
  const b = bottom === undefined ? 0.68 : bottom;
  const t = top === undefined ? 1.0 : top;
  for (let i = 0; i < n; i++) {
    const y = pos.getY(i);
    let s = b + (t - b) * clamp(y + 0.5, 0, 1);
    // 顶面稍亮，底面更暗
    const ny = geo.attributes.normal ? geo.attributes.normal.getY(i) : 0;
    s *= 0.94 + 0.09 * (ny * 0.5 + 0.5);
    arr[i * 3] = s; arr[i * 3 + 1] = s; arr[i * 3 + 2] = s;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
function texScaleUV(geo, u, v) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  uv.needsUpdate = true;
  return geo;
}
