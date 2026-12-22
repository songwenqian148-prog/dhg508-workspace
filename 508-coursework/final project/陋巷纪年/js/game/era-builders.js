'use strict';
/* =========================================================================
   陋巷纪年 · game/era-builders —— 六个纪元的街区布局（ERA_BUILDERS）
   ========================================================================= */
const ERA_BUILDERS = {
  song: function (e) {
    makeStreets(20, 20, 6);
    cityGate(22, 2, 0, e);
    // 酒楼 + 塔楼
    makeHouse(2, 2, 8, 6, { door: 'e', food: 2, wallH: 2.25 });
    tower(6, 3, e);
    // 官仓（封仓大库）
    makeHouse(28, 2, 12, 8, { door: 'w', food: 5, sealed: true, wallH: 2.25 });
    // 里坊
    denseHouses(2, 2, 18, 18, { foodP: 0.6 });
    denseHouses(27, 2, 43, 18, { foodP: 0.5 });
    denseHouses(2, 27, 18, 43, { foodP: 0.6, ruinP: 0.18 });
    denseHouses(27, 27, 43, 43, { foodP: 0.5 });
    // 南面水渠 + 木桥
    for (let x = 2; x <= 43; x++) { setT(x, 41, T.WATER); setT(x, 42, T.WATER); setT(x, 43, T.WATER); }
    for (let y = 40; y <= 43; y++) { setT(22, y, T.GROUND); setT(23, y, T.GROUND); }
    for (let y = 40; y <= 43; y++) { setT(9, y, T.GROUND); setT(10, y, T.GROUND); }
    // 夜市：沿十字街口的摊位、灯笼、布幡
    for (let k = 0; k < 9; k++) {
      const x = 4 + k * 4.4;
      if (x > 43) break;
      place('stall', Math.round(x), 19, k % 2 ? 0.12 : -0.12);
      place('lantern', Math.round(x) + 1, 18);
      if (k % 2 === 0) place('bannerStick', Math.round(x) - 1, 19, 0.2);
      place('stall', Math.round(x), 26, k % 2 ? -0.12 : 0.12);
    }
    place('well', 18, 18); place('barrel', 17, 18); place('jar', 19, 18);
    place('cart', 15, 23); place('haystack', 40, 23); place('bench', 12, 24);
    place('drum', 24, 16); place('brazier', 26, 24);
    // 中心市集：两排摊位 + 摊下的粮食
    for (let k = 0; k < 4; k++) {
      const x = 16 + k * 3, y = 15;
      place('stall', x, y, k % 2 ? 0.1 : -0.1);
      place('lantern', x + 1, y - 1);
      const fx = x, fy = y + 1;
      if (getT(fx, fy) === T.GROUND) { setT(fx, fy, T.FOOD); setAmt(fx, fy, ri(6, 9)); }
      place('crate', x + 2, y + 1, rand(0, 1));
    }
    for (let k = 0; k < 3; k++) {
      const x = 17 + k * 4, y = 26;
      place('stall', x, y, 3.14 + (k % 2 ? 0.1 : -0.1));
      if (getT(x, y + 1) === T.GROUND) { setT(x, y + 1, T.FOOD); setAmt(x, y + 1, ri(5, 8)); }
    }
    place('haystack', 27, 18); place('cart', 27, 27); place('jar', 26, 17);
    // 树
    for (const p of [{ x: 19, y: 28 }, { x: 26, y: 19 }, { x: 12, y: 19 }, { x: 41, y: 19 }, { x: 6, y: 24 }]) {
      if (getT(p.x, p.y) === T.GROUND) setT(p.x, p.y, T.TREE);
    }
    for (let k = 0; k < 6; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
      if (p) { place('crate', p.x, p.y, rand(0, 1)); setT(p.x, p.y, T.CRATE); }
    }
    e._spawnSpots = makeDirtPatches(10, 5);
  },

  plague1347: function (e) {
    makeStreets(19, 20, 6);
    // 教堂占据西北
    const church = makeHouse(3, 2, 13, 11, { door: 's', food: 1, wallH: 2.7 });
    if (church) { tower(9, 3, e); place('churchCross', 9, 4); }
    denseHouses(19, 2, 43, 17, { foodP: 0.45, ruinP: 0.25, wallH: 2.0 });
    denseHouses(2, 20, 17, 43, { foodP: 0.4, ruinP: 0.3, wallH: 2.0 });
    denseHouses(20, 27, 43, 43, { foodP: 0.4, ruinP: 0.3, wallH: 2.0 });
    // 红十字与钉门
    for (let k = 0; k < 5; k++) {
      const p = randWalkable(function (x, y) {
        return getT(x, y) === T.GROUND && !inAnyHouse(x, y) && dist2(x, y, 20, 20) < 18;
      });
      if (p) { place('plasterCross', p.x, p.y); setT(p.x, p.y, T.BARRIER); }
    }
    // 码头（东南）
    for (let x = 24; x <= 43; x++) for (let y = 40; y <= 43; y++) setT(x, y, T.WATER);
    for (let x = 24; x <= 43; x++) setT(x, 39, T.WOOD);
    place('boat', 34, 41, 0.2, 1.5);
    place('barrel', 29, 38); place('crate', 35, 38, 0.4); setT(35, 38, T.CRATE);
    // 火盆、棺材、推车
    place('brazier', 20, 16); place('brazier', 14, 24); place('brazier', 30, 15);
    place('coffin', 24, 18, 0.2); place('coffin', 25, 18, 0.2); place('coffin', 12, 15, -0.4);
    place('cart', 22, 26); place('well', 21, 12);
    place('jar', 20, 12); place('barrel', 19, 13);
    scatterTile(T.CORPSE, 12, function (x, y) { return getT(x, y) === T.GROUND && !inAnyHouse(x, y); }, 2);
    for (const p of [{ x: 33, y: 12 }, { x: 16, y: 33 }, { x: 42, y: 24 }]) {
      if (getT(p.x, p.y) === T.GROUND) setT(p.x, p.y, T.TREE);
    }
    e._spawnSpots = makeDirtPatches(9, 5);
  },

  ming1640: function (e) {
    makeStreets(21, 19, 6);
    cityGate(23, 2, 0, e);
    // 四合院
    makeHouse(2, 2, 9, 8, { door: 's', food: 2, wallH: 2.0 });
    makeHouse(30, 2, 11, 9, { door: 'w', food: 2, sealed: true, wallH: 2.0 });
    denseHouses(2, 2, 18, 18, { foodP: 0.5, ruinP: 0.2 });
    denseHouses(27, 2, 43, 18, { foodP: 0.45, ruinP: 0.25 });
    denseHouses(2, 27, 18, 43, { foodP: 0.45, ruinP: 0.25 });
    denseHouses(27, 27, 43, 43, { foodP: 0.5, ruinP: 0.2 });
    // 牌坊
    place('paifang', 23, 17);
    // 兵营
    place('spearRack', 17, 24); place('spearRack', 18, 24);
    place('drum', 24, 24); place('brazier', 25, 26);
    // 棺材铺
    for (let k = 0; k < 6; k++) place('coffin', 32 + k, 16, (k % 2) * 0.15);
    place('incense', 31, 15);
    scatterTile(T.CORPSE, 20, function (x, y) { return getT(x, y) === T.GROUND && !inAnyHouse(x, y); }, 2);
    for (const p of [{ x: 14, y: 16 }, { x: 29, y: 15 }, { x: 8, y: 24 }, { x: 36, y: 26 }]) {
      if (getT(p.x, p.y) === T.GROUND) setT(p.x, p.y, T.TREE);
    }
    place('well', 14, 22); place('jar', 13, 23);
    for (let k = 0; k < 5; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
      if (p) { place('crate', p.x, p.y, rand(0, 1)); setT(p.x, p.y, T.CRATE); }
    }
    e._spawnSpots = makeDirtPatches(8, 5);
  },

  manchuria1910: function (e) {
    railway(2, 7, 42, 0, e);
    makeStreets(19, 20, 6);
    // 站房
    makeHouse(2, 10, 12, 6, { door: 's', food: 1, wallH: 2.2 });
    denseHouses(2, 10, 18, 18, { foodP: 0.4, ruinP: 0.2 });
    denseHouses(19, 10, 43, 18, { foodP: 0.4, ruinP: 0.2 });
    denseHouses(2, 27, 18, 43, { foodP: 0.5, ruinP: 0.15 });
    denseHouses(27, 27, 43, 39, { foodP: 0.4, ruinP: 0.2 });
    // 防疫棚
    place('tent', 22, 14, 0); place('tent', 24, 14, 0);
    place('stretcher', 23, 16, 0.2); place('stretcher', 21, 16, -0.1);
    // 封锁线
    for (let x = 12; x <= 34; x++) if (x % 4 !== 0 && getT(x, 18) === T.GROUND) setT(x, 18, T.BARRIER);
    place('barbedWire', 17, 18); place('barbedWire', 20, 18); place('barbedWire', 31, 18);
    // 焚尸场（东南）
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const x = 36 + dx, y = 36 + dy;
      if (Math.abs(dx) + Math.abs(dy) <= 1) setT(x, y, T.FIRE);
      else if (getT(x, y) === T.GROUND) setT(x, y, T.RUBBLE);
    }
    place('brazier', 33, 34); place('coffin', 38, 34, 0.3); place('coffin', 39, 38, -0.2);
    place('telegraph', 6, 10); place('telegraph', 18, 10); place('telegraph', 28, 10); place('telegraph', 38, 10);
    place('trainCar', 5, 9, 0, 1.0); place('trainCar', 12, 9, 0, 1.0); place('trainCar', 30, 9, 0, 1.0);
    for (let k = 0; k < 12; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
      if (p) place('snowPile', p.x, p.y, rand(0, 3));
    }
    for (let x = 2; x <= 9; x++) for (let y = 30; y <= 33; y++) if (getT(x, y) === T.GROUND) setT(x, y, T.WATER);
    place('well', 24, 22);
    e._spawnSpots = makeDirtPatches(7, 5);
  },

  sparrows1958: function (e) {
    makeStreets(20, 21, 6);
    denseHouses(2, 2, 18, 18, { foodP: 0.5, ruinP: 0.1 });
    denseHouses(27, 2, 43, 18, { foodP: 0.45, ruinP: 0.12 });
    denseHouses(27, 27, 43, 43, { foodP: 0.45, ruinP: 0.1 });
    // 公社粮仓（大）
    makeHouse(3, 27, 16, 8, { door: 'n', food: 7, sealed: true, wallH: 2.4 });
    denseHouses(21, 27, 25, 43, { w: 4, h: 4, gap: 1, foodP: 0.3 });
    // 土高炉
    place('blastFurnace', 35, 24, 0.2, 1.15);
    place('blastFurnace', 38, 26, 0.1, 1.0);
    for (let dx = 0; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) {
      const x = 36 + dx, y = 25 + dy;
      if (getT(x, y) === T.GROUND) setT(x, y, T.RUBBLE);
    }
    // 宣传 / 红旗 / 喇叭 / 食堂
    place('sloganBoard', 23, 17, 0);
    place('sloganBoard', 8, 19, 1.57);
    place('redFlag', 26, 19); place('redFlag', 14, 19);
    place('loudspeaker', 24, 18, 0.3); place('loudspeaker', 18, 26, -0.4);
    place('bigWok', 24, 32); place('grainSack', 22, 34); place('grainSack', 23, 34);
    place('cart', 16, 25); place('haystack', 6, 25); place('bench', 12, 23);
    for (let k = 0; k < 7; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && dist2(x, y, 18, 34) < 14);
      if (p) setT(p.x, p.y, T.TRAP);
    }
    for (let k = 0; k < 3; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND);
      if (p) { setT(p.x, p.y, T.POISON); setAmt(p.x, p.y, 1); }
    }
    e._spawnSpots = makeDirtPatches(7, 5);
  },

  covid2020: function (e) {
    makeStreets(20, 21, 8);
    // 高层住宅群（只作背景，不进入）
    for (let k = 0; k < 4; k++) {
      place('towerBlock', 4 + k * 6, 3, 0, 1.0);
      place('towerBlock', 33 + k * 3, 3 + (k % 2) * 9, 0, 1.0);
      place('towerBlock', 4 + k * 6, 41, 0, 1.0);
    }
    // 便利店（封条）
    makeHouse(27, 24, 9, 7, { door: 'w', food: 2, sealed: true });
    place('fenceTape', 27, 30);
    // 沿街铺面与住家
    denseHouses(2, 12, 18, 18, { w: 5, h: 4, gap: 1, foodP: 0.35, ruinP: 0.15 });
    denseHouses(27, 12, 43, 20, { w: 5, h: 4, gap: 1, foodP: 0.35, ruinP: 0.15 });
    denseHouses(2, 27, 18, 33, { w: 5, h: 4, gap: 1, foodP: 0.3, ruinP: 0.2 });
    denseHouses(27, 32, 43, 38, { w: 5, h: 4, gap: 1, foodP: 0.3, ruinP: 0.2 });
    place('deliveryBox', 16, 11, 0); place('deliveryBox', 17, 11, 0);
    place('bikeShare', 24, 14, 0.1); place('bikeShare', 25, 15, 0.2); place('bikeShare', 26, 14, -0.1);
    place('car', 14, 24, 1.57, 1.0); place('car', 31, 28, 1.57, 1.0);
    place('scooter', 13, 22, 0.4);
    place('streetLamp', 19, 13); place('streetLamp', 29, 30); place('streetLamp', 8, 23);
    place('cctv', 22, 12, -0.4); place('cctv', 30, 21, 2.6);
    place('trashBin', 12, 16); place('dumpster', 33, 12); place('dumpster', 8, 27);
    place('testBooth', 24, 34, 0); place('fenceTape', 25, 31);
    place('acUnit', 6, 12); place('acUnit', 12, 12); place('acUnit', 35, 12);
    place('signboard', 18, 17, 0); place('signboard', 27, 21, 0.4);
    place('pottedPlant', 14, 14); place('pottedPlant', 30, 26);
    // 下水管
    let px = 10, py = 36;
    for (let k = 0; k < 14 && px + k < W - 2; k++) setT(px + k, py, T.PIPE);
    for (let k = 1; k <= 8 && py - k > 2; k++) setT(px + 13, py - k, T.PIPE);
    for (let k = 0; k < 6; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
      if (p) { setT(p.x, p.y, T.POISON); setAmt(p.x, p.y, 1); }
    }
    for (let k = 0; k < 5; k++) {
      const p = randWalkable((x, y) => getT(x, y) === T.GROUND && !inAnyHouse(x, y));
      if (p) setT(p.x, p.y, T.TRAP);
    }
    e._spawnSpots = makeDirtPatches(5, 5);
  }
};

/* ================= 生成纪元世界 ================= */
