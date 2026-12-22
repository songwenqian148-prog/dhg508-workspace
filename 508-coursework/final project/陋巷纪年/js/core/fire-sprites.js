'use strict';
/* =========================================================================
   陋巷纪年 · core/fire-sprites —— 火焰/烟精灵与粒子着色器
   目标：不比粒子数，靠「形状 + 颜色温度 + 旋转 + 风」让火看起来是火。
   ========================================================================= */
let fireSprite = null, smokeSprite = null;

/* 火焰贴图：外层橙红舌、内层亮黄芯、最里白热。
   做法＝三层径向/线性渐变叠加，再用 destination-out 咬出缺口，
   最后 shadowBlur 一次把边缘软化，避免「贴纸感」。 */
function makeFireSprite() {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const cx = S / 2;

  // 外焰：上尖下宽的舌形，颜色从橙到红
  const body = g.createLinearGradient(0, S * 0.06, 0, S * 0.98);
  body.addColorStop(0.00, 'rgba(255,120,26,0)');
  body.addColorStop(0.18, 'rgba(255,132,32,0.55)');
  body.addColorStop(0.45, 'rgba(255,168,58,0.85)');
  body.addColorStop(0.75, 'rgba(255,120,40,0.55)');
  body.addColorStop(1.00, 'rgba(150,40,12,0)');
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(cx, S * 0.05);
  g.bezierCurveTo(cx + S * 0.17, S * 0.28, cx + S * 0.20, S * 0.62, cx + S * 0.07, S * 0.95);
  g.bezierCurveTo(cx + S * 0.03, S * 1.00, cx - S * 0.03, S * 1.00, cx - S * 0.10, S * 0.95);
  g.bezierCurveTo(cx - S * 0.20, S * 0.62, cx - S * 0.17, S * 0.28, cx, S * 0.05);
  g.fill();

  // 内焰：更短更亮的核
  g.globalCompositeOperation = 'lighter';
  const core = g.createRadialGradient(cx, S * 0.62, S * 0.02, cx, S * 0.66, S * 0.30);
  core.addColorStop(0.00, 'rgba(255,255,236,0.98)');
  core.addColorStop(0.30, 'rgba(255,232,150,0.80)');
  core.addColorStop(0.62, 'rgba(255,168,58,0.34)');
  core.addColorStop(1.00, 'rgba(255,120,30,0)');
  g.fillStyle = core;
  g.beginPath(); g.arc(cx, S * 0.64, S * 0.30, 0, 7); g.fill();

  // 热底：贴地的一条亮边
  const base = g.createRadialGradient(cx, S * 0.93, 1, cx, S * 0.93, S * 0.34);
  base.addColorStop(0, 'rgba(255,226,150,0.55)');
  base.addColorStop(1, 'rgba(255,120,30,0)');
  g.fillStyle = base;
  g.beginPath(); g.arc(cx, S * 0.93, S * 0.34, 0, 7); g.fill();

  // 咬边：让轮廓不规则（火舌的碎边）
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 26; k++) {
    g.fillStyle = 'rgba(0,0,0,' + rand(0.05, 0.16) + ')';
    g.beginPath();
    g.arc(rand(S * 0.10, S * 0.90), rand(S * 0.12, S * 0.98), rand(S * 0.02, S * 0.09), 0, 7);
    g.fill();
  }
  // 顶部削薄：上端更容易碎
  const cut = g.createLinearGradient(0, 0, 0, S * 0.42);
  cut.addColorStop(0, 'rgba(0,0,0,0.95)');
  cut.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cut;
  g.fillRect(0, 0, S, S * 0.42);

  g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/* 烟：软、灰、边缘碎；中段最浓 */
function makeSmokeSprite() {
  const S = 96;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(S / 2, S / 2, S * 0.03, S / 2, S / 2, S * 0.48);
  grd.addColorStop(0.00, 'rgba(255,255,255,0.62)');
  grd.addColorStop(0.40, 'rgba(232,230,226,0.34)');
  grd.addColorStop(0.72, 'rgba(200,198,194,0.14)');
  grd.addColorStop(1.00, 'rgba(180,178,174,0)');
  g.fillStyle = grd;
  g.beginPath(); g.arc(S / 2, S / 2, S * 0.48, 0, 7); g.fill();
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 22; k++) {
    g.fillStyle = 'rgba(0,0,0,' + rand(0.06, 0.2) + ')';
    g.beginPath();
    g.arc(rand(S * 0.12, S * 0.88), rand(S * 0.12, S * 0.88), rand(S * 0.04, S * 0.16), 0, 7);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* 点精灵着色器：
   - pangle：每颗粒子自己的旋转（火舌会转，贴纸不会）
   - psize/palpha/pcolor：大小、透明度、温度色
   - 取样时按半径再压一次 alpha，边缘不会出现方块 */
function fireShader(additive, sprite) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: sprite }, uTint: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: [
      'attribute vec3 pcolor;',
      'attribute float psize;',
      'attribute float palpha;',
      'attribute float pangle;',
      'varying vec3 vC;',
      'varying float vA;',
      'varying float vAng;',
      'void main() {',
      '  vC = pcolor; vA = palpha; vAng = pangle;',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  gl_PointSize = psize * (520.0 / max(0.30, -mv.z));',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform sampler2D map;',
      'varying vec3 vC;',
      'varying float vA;',
      'varying float vAng;',
      'void main() {',
      '  vec2 p = gl_PointCoord - 0.5;',
      '  float s = sin(vAng), c = cos(vAng);',
      '  vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + 0.5;',
      '  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) discard;',
      '  vec4 t = texture2D(map, q);',
      '  float r = length(p) * 2.0;',
      '  float edge = smoothstep(1.0, 0.55, r);',
      '  float a = t.a * vA * edge;',
      '  if (a < 0.004) discard;',
      '  gl_FragColor = vec4(vC * t.rgb, ' + (additive ? 'a' : 'a * 0.9') + ');',
      '}'
    ].join('\n'),
    transparent: true, depthWrite: false, depthTest: true,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending
  });
}
