'use strict';
/* =========================================================================
   陋巷纪年 · core/materials —— 几何缓存、材质、场景/光照、昼夜、地表配色
   ========================================================================= */
let boxGeo, wallGeo, cylGeo, glowGeo, sphereGeo;
function initGeom() {
  boxGeo = shadeVerts(new THREE.BoxGeometry(1, 1, 1), 0.8, 1.0);
  wallGeo = shadeVerts(texScaleUV(new THREE.BoxGeometry(1, 1, 1), 1, 2), 0.76, 1.0);
  cylGeo = shadeVerts(new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, false), 0.72, 1.0);
  glowGeo = new THREE.BoxGeometry(1, 1, 1);
  sphereGeo = new THREE.SphereGeometry(0.5, 12, 9);
}
function matStd(map, rough, metal) {
  return new THREE.MeshStandardMaterial({
    map: map || null, roughness: rough === undefined ? 0.88 : rough,
    metalness: metal === undefined ? 0.02 : metal, vertexColors: true
  });
}

/* 从已画好的贴图派生一张灰度凹凸图：
   同一套程序化花纹，直接当 bumpMap 用，火光扫过时砖缝、瓦楞、木纹会有起伏。
   不需要额外美术资源，内存代价约等于一张同尺寸灰度图。 */
function bumpFrom(tex, scale) {
  const src = tex && tex.image;
  if (!src || !src.width) return null;
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
    const v = Math.max(0, Math.min(255, (l - 128) * 1.7 + 128));
    d[i] = v; d[i + 1] = v; d[i + 2] = v;
  }
  g.putImageData(img, 0, 0);
  const bt = new THREE.CanvasTexture(c);
  bt.wrapS = THREE.RepeatWrapping; bt.wrapT = THREE.RepeatWrapping;
  bt.repeat.copy(tex.repeat);
  bt.anisotropy = 4;
  return bt;
}
function withBump(mat, scale) {
  if (!mat || !mat.map) return mat;
  const b = bumpFrom(mat.map, scale);
  if (b) { mat.bumpMap = b; mat.bumpScale = scale; }
  return mat;
}

/* =========================================================================
   场景
   ========================================================================= */
function initThree() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // 阴影每 3 帧刷一次：静态场景占绝大多数，省下约 2/3 的阴影 pass
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.id = 'gameCanvas';
  document.body.insertBefore(renderer.domElement, document.body.firstChild);

  initGeom();
  const groundMap = makeGroundTex();
  matGround = withBump(matStd(groundMap, 0.95, 0), 0.55);
  matGround.normalMap = normalFromCanvas(groundMap.image, 1.2);
  matGround.normalScale = new THREE.Vector2(0.55, 0.55);
  matWall = withBump(matStd(makeBrickTex(), 0.9, 0), 0.9);
  matWall.normalMap = normalFromCanvas(matWall.map.image, 2.2);
  matWall.normalScale = new THREE.Vector2(0.9, 0.9);
  matProp = withBump(matStd(makePlankTex(), 0.82, 0.03), 0.45);
  matProp.normalMap = normalFromCanvas(matProp.map.image, 1.6);
  matProp.normalScale = new THREE.Vector2(0.75, 0.75);
  matRoof = withBump(matStd(makeRoofTex(), 0.85, 0.02), 0.75);
  matRoof.normalMap = normalFromCanvas(matRoof.map.image, 2.0);
  matRoof.normalScale = new THREE.Vector2(0.8, 0.8);
  matCyl = matStd(makeMetalTex(), 0.6, 0.22);
  matBark = withBump(matStd(makeBarkTex(), 0.95, 0), 0.6);
  // 车削罐没有顶点色属性，必须关掉 vertexColors，否则实例颜色会乘成黑色
  matJar = new THREE.MeshStandardMaterial({
    map: makeClayTex(), roughness: 0.9, metalness: 0.02, vertexColors: false
  });
  matJar.bumpMap = bumpFrom(matJar.map, 0.3);
  matJar.bumpScale = 0.3;
  matJar.normalMap = normalFromCanvas(matJar.map.image, 1.4);
  matJar.normalScale = new THREE.Vector2(0.6, 0.6);
  matCrate = matProp;
  // 瓦垄几何没有顶点色属性，必须关掉 vertexColors，否则会渲染成黑色
  matTile = new THREE.MeshStandardMaterial({
    map: makeRoofTex(), roughness: 0.86, metalness: 0.02, vertexColors: false
  });
  matTile.bumpMap = bumpFrom(matTile.map, 0.5);
  matTile.bumpScale = 0.5;
  matTile.normalMap = normalFromCanvas(matTile.map.image, 1.6);
  matTile.normalScale = new THREE.Vector2(0.7, 0.7);
  // 麻袋用低模球（没有顶点色属性），所以不能用 vertexColors，否则会渲染成黑色
  matSack = new THREE.MeshStandardMaterial({
    map: makeSackTex(), roughness: 0.96, metalness: 0, vertexColors: false
  });
  matSack.bumpMap = bumpFrom(matSack.map, 0.25);
  matSack.bumpScale = 0.25;
  matWater = new THREE.MeshStandardMaterial({
    map: makeWaterTex(), color: 0xffffff, transparent: true, opacity: 0.7,
    roughness: 0.16, metalness: 0.28, vertexColors: true
  });
  matGlow = new THREE.MeshBasicMaterial({});
  matLeaf = new THREE.MeshStandardMaterial({ map: makeFurTex(), roughness: 0.94, metalness: 0.0 });
  matOuter = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0.0 });
  matTree = matStd(makeFurTex(), 0.95, 0);

  hemi = new THREE.HemisphereLight(0xdfe8ff, 0x4a4034, 0.9);
  scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff0d8, 1.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 70;
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.028;
  scene.add(sun);
  scene.add(sun.target);
  fill = new THREE.DirectionalLight(0x8fa8d8, 0.35);
  fill.position.set(-8, 9, -6);
  scene.add(fill);
  moon = new THREE.DirectionalLight(0x8ea8d0, 0.0);
  moon.position.set(-5, 10, 7);
  scene.add(moon);

  scene.fog = new THREE.FogExp2(0x2a241c, 0.02);
  scene.background = new THREE.Color(0x2a241c);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ---------- 大气 ---------- */
let fogBase = new THREE.Color(0x2a241c);
const nightFog = new THREE.Color(0x070a12);
function applyAtmosphere(era) {
  if (!era) return;
  scene.fog.density = era.fogD;
  hemi.color.set(era.sky);
  hemi.groundColor.set(era.gnd);
  fogBase.set(era.fog);
  if (matGround) matGround.color.set(era.groundTint || 0xffffff);
  if (matOuter && era.pal && era.pal.ground) matOuter.color.set(era.pal.ground[0]);
  if (matOuter && matGround && matGround.map) matOuter.map = matGround.map;
  applyDayNight();
}
function applyDayNight() {
  const nf = clamp(nightMix, 0, 1);
  hemi.intensity = lerp(1.18, 0.55, nf);
  sun.intensity = lerp(1.5, 0.16, nf);
  fill.intensity = lerp(0.4, 0.12, nf);
  moon.intensity = lerp(0.0, 0.55, nf);
  scene.fog.color.copy(fogBase).lerp(nightFog, nf * 0.82);
  if (scene.background) scene.background.copy(scene.fog.color);
  if (matGlow) matGlow.color.setScalar(lerp(0.34, 1.0, nf));
  if (matWater) matWater.opacity = lerp(0.72, 0.86, nf);
}
function updateSunlight(px, pz) {
  if (!sun) return;
  sun.position.set(px + 10, 17, pz + 8);
  sun.target.position.set(px, 0, pz);
  sun.target.updateMatrixWorld();
  if (fill) fill.position.set(px - 9, 11, pz - 7);
  if (moon) moon.position.set(px - 7, 13, pz + 9);
}

/* =========================================================================
   世界数据 → 渲染
   ========================================================================= */
function tileColorFor(x, y, t) {
  const era = ERAS[eraIdx];
  const key = TILE_PAL[t] || 'ground';
  let arr = era.pal[key];
  if (!arr) arr = era.pal.ground;
  if (typeof arr === 'string') return tmpColor.set(arr);
  // 用 3×3 的块选择色板，避免逐格棋盘感
  const v = Math.abs((Math.floor(x / 3) * 37 + Math.floor(y / 3) * 61)) % arr.length;
  tmpColor.set(arr[v]);
  if (meta[idx(x, y)] & 8) tmpColor.multiplyScalar(0.26); // 火烧过的焦土
  return tmpColor;
}
