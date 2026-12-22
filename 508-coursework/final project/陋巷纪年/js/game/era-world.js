'use strict';
/* =========================================================================
   陋巷纪年 · game/era-world —— 生成纪元世界、地面材质、亮物、实体清理
   ========================================================================= */
function buildEraWorld() {
  clearEntities();
  houseRects.length = 0;
  propScenes.length = 0;
  fires.length = 0;
  clearSceneProps();
  nest = { alive: false, tx: 0, ty: 0, level: 0, store: 0, preg: false, pregT: 0, pregCd: 0, pups: [], starveT: 0 };
  partner = null;
  plague = 0; plagueStage = 0; evtT = rand(20, 28); flavorT = rand(24, 36);
  flags.sealedLoot = false;
  activeEvents = []; eraTime = 0; eventQueue = []; retryQueue = [];
  for (const ev of ERAS[eraIdx].events) ev._tries = 0;
  temps = []; warnings = [];
  const e = ERAS[eraIdx];
  fillAll(T.GROUND);
  borderWall();
  spawnPos = { x: W / 2, z: H / 2 };
  const b = ERA_BUILDERS[e.id];
  if (b) b(e);
  streetDressing(e);
  // 通用散布
  const spots = e._spawnSpots || [];
  if (spots.length) {
    const top = spots.slice(0, Math.min(3, spots.length));
    const sp = pick(top);
    spawnPos = { x: sp.x + 0.5, z: sp.y + 0.5 };
  } else {
    const p = randWalkable();
    if (p) spawnPos = { x: p.x + 0.5, z: p.y + 0.5 };
  }
  // 粮食 / 水 / 尸体 / 树
  scatterTile(T.FOOD, e.foods, (x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y), 6);
  for (let k = 0; k < e.waters; k++) {
    const p = randWalkable((x, y) => getT(x, y) === T.GROUND);
    if (p) setT(p.x, p.y, T.WATER);
  }
  scatterTile(T.CORPSE, e.corpses, (x, y) => getT(x, y) === T.GROUND, 2);
  for (let k = 0; k < e.trees; k++) {
    const p = randWalkable((x, y) => {
      if (getT(x, y) !== T.GROUND || inAnyHouse(x, y)) return false;
      let n = 0;
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (walkT(x + d[0], y + d[1])) n++;
      return n >= 3 && dist2(x, y, spawnPos.x, spawnPos.z) > 6;
    });
    if (p) setT(p.x, p.y, T.TREE);
  }
  // 额外的泥地保证能筑巢
  if (!(e.id === 'covid2020')) makeDirtPatches(2, 10);
  // 亮物
  spawnHoardItems(e);
  // 事件时间表
  e.events.forEach(function (ev, i) { eventQueue.push({ def: ev, at: ev.at, done: false }); });
  rebuildWorldNow();
  UI.drawMiniBase();
  applyAtmosphere(e);
  setGroundTexture(e.ground);
}

/* ---------- 地面材质切换 ---------- */
function setGroundTexture(kind) {
  if (!matGround) return;
  const key = kind || 'soil';
  if (!MGEO_GROUND[key]) {
    if (key === 'cobble') MGEO_GROUND[key] = makeCobbleTex();
    else if (key === 'snow') MGEO_GROUND[key] = makeSnowTex();
    else if (key === 'asphalt') MGEO_GROUND[key] = makeAsphaltTex();
    else MGEO_GROUND[key] = makeGroundTex();
  }
  matGround.map = MGEO_GROUND[key];
  matGround.needsUpdate = true;
  if (typeof matOuter !== 'undefined' && matOuter) matOuter.map = matGround.map;
}
const MGEO_GROUND = {};

/* ---------- 亮物收藏 ---------- */
function spawnHoardItems(e) {
  const items = HOARD_ITEMS.filter(function (it) { return it.era === eraIdx; });
  const n = 4;
  for (let k = 0; k < n; k++) {
    const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
    if (!p) continue;
    const it = items[k % Math.max(1, items.length)];
    const rig = new THREE.Group();
    const color = it ? it.color : '#e8d8a0';
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.16),
      new THREE.MeshStandardMaterial({ color: color, roughness: 0.35, metalness: 0.7, emissive: new THREE.Color(color), emissiveIntensity: 0.35 }));
    base.position.y = 0.07;
    base.castShadow = true;
    rig.add(base);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.22, depthWrite: false }));
    halo.position.y = 0.12;
    rig.add(halo);
    rig.position.set(p.x + 0.5, GROUND_Y, p.y + 0.5);
    scene.add(rig);
    hoardPickups.push({ x: p.x + 0.5, z: p.y + 0.5, item: it || null, rig: rig, t: rand(0, 6), taken: false });
  }
}
const hoardPickups = [];

/* ================= 实体 ================= */
