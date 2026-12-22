'use strict';
/* =========================================================================
   陋巷纪年 · game/fx —— 历史事件布景（行军、商船、焚尸、锣鼓、封城…）
   ========================================================================= */
function dropFoodAt(spot, n, amt) {
  for (let k = 0; k < n; k++) {
    const x = clamp(spot.tx + ri(-3, 3), 2, W - 3), y = clamp(spot.ty + ri(-3, 3), 2, H - 3);
    if (TILE_WALK[getT(x, y)] === 1 && !inAnyHouse(x, y)) { setT(x, y, T.FOOD); setAmt(x, y, amt || 6); }
  }
}
function dropCorpseAt(spot, n) {
  for (let k = 0; k < n; k++) {
    const x = clamp(spot.tx + ri(-4, 4), 2, W - 3), y = clamp(spot.ty + ri(-4, 4), 2, H - 3);
    if (getT(x, y) === T.GROUND && !inAnyHouse(x, y)) { setT(x, y, T.CORPSE); setAmt(x, y, 2); }
  }
}
function marchAcross(kind, n, speed, dur, dx, dz, spot) {
  for (let k = 0; k < n; k++) {
    const sx = spot.tx + (dx ? -dx * (8 + k * 1.4) : ri(-3, 3));
    const sz = spot.ty + (dz ? -dz * (8 + k * 1.4) : ri(-3, 3));
    const h = spawnHuman(kind, clamp(sx, 1.5, W - 1.5), clamp(sz, 1.5, H - 1.5), { cross: { dx: dx, dz: dz }, temp: dur });
    if (h) h.cross = { dx: dx, dz: dz };
  }
}
function spawnPropsAround(type, spot, n, rad, rot) {
  for (let k = 0; k < n; k++) {
    const x = clamp(spot.tx + ri(-rad, rad), 2, W - 3), y = clamp(spot.ty + ri(-rad, rad), 2, H - 3);
    if (TILE_WALK[getT(x, y)] === 1) place(type, x, y, rot === undefined ? rand(0, 1) : rot);
  }
}
const FX = {
  march: function (spot) {
    marchAcross('soldier', 5, 2.4, 30, 1, 0, spot);
    dropFoodAt(spot, 2, 5);
    addProp('bannerStick', spot.tx + 1, spot.ty + 1, 0.2);
    worldDirty = true;
  },
  feast: function (spot) {
    dropFoodAt(spot, 7, 8);
    spawnPropsAround('lantern', spot, 3, 4);
    worldDirty = true;
    toast('夜市开张，粮食遍地', 'good');
  },
  sealed: function (spot) {
    for (const r of houseRects) {
      for (let x = r.x0; x <= r.x1; x++) for (let y = r.y0; y <= r.y1; y++) {
        if (getT(x, y) === T.FOOD) meta[idx(x, y)] = 1;
      }
    }
    spawnPropsAround('crate', spot, 2, 4);
    toast('官仓封了 —— 要啃开木板才能吃到粮', 'warn');
    worldDirty = true;
  },
  fire: function (spot) {
    for (let k = 0; k < 3; k++) {
      const x = clamp(spot.tx + ri(-3, 3), 3, W - 4), y = clamp(spot.ty + ri(-3, 3), 3, H - 4);
      startFire(x, y);
    }
    toast('走水了！', 'warn');
  },
  ship: function (spot) {
    place('boat', spot.tx, spot.ty, 0.3, 1.3);
    place('barrel', spot.tx + 2, spot.ty + 1);
    for (let k = 0; k < 3; k++) spawnHuman('merchant', spot.x + rand(-2, 2), spot.z + rand(-2, 2));
    plague = Math.min(100, plague + 18);
    worldDirty = true;
  },
  doctor: function (spot) {
    spawnHuman('doc', spot.x, spot.z);
    spawnHuman('doc', spot.x + 1.5, spot.z + 1.5);
    plague = Math.min(100, plague + 10);
  },
  seal: function (spot) {
    let n = 0;
    for (const r of houseRects) {
      if (n >= 4) break;
      const x = r.x0 + 1, y = r.y0 + 1;
      if (TILE_WALK[getT(x, y + 1)] === 1 && getT(x, y) !== T.WOOD) { setT(x, y, T.BARRIER); n++; }
    }
    for (let k = 0; k < 4; k++) spawnPropsAround('plasterCross', spot, 1, 4);
    dropCorpseAt(spot, 2);
    worldDirty = true;
    toast('有人把门钉死了', 'warn');
  },
  dieoff: function (spot) {
    dropCorpseAt(spot, 8);
    plague = 100; plagueStage = Math.max(plagueStage, 2);
    for (let i = humans.length - 1; i >= 0 && humans.length > 2; i--) {
      if (Math.random() < 0.6) { scene.remove(humans[i].rig.g); humans.splice(i, 1); }
    }
    toast('城里三分之一的灯熄了', 'warn');
  },
  refugees: function (spot) {
    marchAcross('plague', 4, 1.9, 32, 1, 0, spot);
    dropCorpseAt(spot, 2);
  },
  corpses: function (spot) {
    dropCorpseAt(spot, 6);
    spawnHuman('porter', spot.x, spot.z, { cross: { dx: 1, dz: 0 } });
    worldDirty = true;
  },
  coffins: function (spot) {
    spawnPropsAround('coffin', spot, 4, 3, 0.2);
    dropCorpseAt(spot, 4);
    worldDirty = true;
  },
  siege: function (spot) {
    marchAcross('soldier', 6, 2.6, 34, 1, 0, spot);
    for (let k = 0; k < 3; k++) startFire(clamp(spot.tx + ri(-4, 4), 3, W - 4), clamp(spot.ty + ri(-4, 4), 3, H - 4));
    dropFoodAt(spot, 3, 4);
    shake = 0.5;
    sfx('boom');
  },
  train: function (spot) {
    sfx('boom');
    spawnHuman('laborer1910', spot.x, spot.z, { cross: { dx: 1, dz: 0 } });
    spawnHuman('soldier1910', spot.x + 2, spot.z + 1);
    for (let k = 0; k < 3; k++) {
      const x = clamp(spot.tx + ri(-3, 3), 3, W - 4), y = clamp(spot.ty + ri(-3, 3), 3, H - 4);
      if (getT(x, y) === T.GROUND) setT(x, y, T.RUBBLE);
    }
    worldDirty = true;
  },
  doctor1910: function (spot) {
    spawnHuman('doctor1910', spot.x, spot.z);
    spawnHuman('doctor1910', spot.x + 1.2, spot.z - 1);
    spawnPropsAround('stretcher', spot, 2, 2);
    worldDirty = true;
  },
  mask: function (spot) {
    for (let k = 0; k < 3; k++) spawnHuman('doctor1910', spot.x + rand(-3, 3), spot.z + rand(-3, 3));
    for (let k = 0; k < 2; k++) {
      const x = clamp(spot.tx + ri(-3, 3), 3, W - 4), y = clamp(spot.ty + ri(-3, 3), 3, H - 4);
      setT(x, y, T.BARRIER);
    }
    plague = Math.max(0, plague - 20);
    worldDirty = true;
  },
  cremation: function (spot) {
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
      const x = clamp(spot.tx + dx, 3, W - 4), y = clamp(spot.ty + dy, 3, H - 4);
      if (Math.abs(dx) + Math.abs(dy) <= 2 && getT(x, y) !== T.WALL) setT(x, y, T.FIRE);
    }
    spawnPropsAround('coffin', spot, 3, 4);
    dropCorpseAt(spot, 3);
    plague = Math.max(0, plague - 30);
    fireFxT = 20;
    worldDirty = true;
    toast('火光冲天 —— 老鼠先跑了', 'hist');
    sfx('boom');
  },
  poster: function (spot) {
    spawnPropsAround('sloganBoard', spot, 2, 4, 0);
    spawnPropsAround('redFlag', spot, 2, 5);
    worldDirty = true;
  },
  catchers: function (spot) {
    for (let k = 0; k < 3; k++) {
      const h = spawnHuman('catcher', spot.x + rand(-3, 3), spot.z + rand(-3, 3));
      if (h) { h.cross = { dx: rand(-1, 1), dz: rand(-1, 1) }; h.temp = 40; }
    }
    for (let k = 0; k < 3; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && dist2(x + 0.5, y + 0.5, player.x, player.z) > 4; });
      if (p) setT(p.x, p.y, T.TRAP);
    }
    toast('锣鼓声起 —— 除四害的队伍来了', 'warn');
    sfx('alert');
  },
  furnace: function (spot) {
    place('blastFurnace', spot.tx, spot.ty, rand(0, 0.5));
    place('blastFurnace', spot.tx + 2, spot.ty + 2, rand(0, 0.5));
    for (let k = 0; k < 2; k++) {
      const x = clamp(spot.tx + ri(1, 4), 3, W - 4), y = clamp(spot.ty + ri(-2, 2), 3, H - 4);
      if (TILE_WALK[getT(x, y)] === 1) setT(x, y, T.RUBBLE);
    }
    worldDirty = true;
    sfx('boom');
  },
  canteen: function (spot) {
    place('bigWok', spot.tx, spot.ty, 0);
    place('grainSack', spot.tx + 1, spot.ty + 1);
    place('grainSack', spot.tx + 2, spot.ty + 1);
    dropFoodAt(spot, 6, 7);
    worldDirty = true;
    toast('食堂开饭了', 'good');
  },
  lockdown: function (spot) {
    for (const h of humans) if (h.kind !== 'courier') { h.fleeing = true; h.fleeT = 8; }
    for (let k = 0; k < 4; k++) {
      const x = clamp(spot.tx + ri(-5, 5), 3, W - 4), y = clamp(spot.ty + ri(-5, 5), 3, H - 4);
      if (TILE_WALK[getT(x, y)] === 1) setT(x, y, T.BARRIER);
    }
    worldDirty = true;
    toast('城市的门一扇扇关上了', 'hist');
  },
  emptyFood: function (spot) {
    for (let i = 0; i < NT; i++) if (map[i] === T.FOOD) tileAmt[i] *= 0.35;
    for (let k = 0; k < 4; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && !inAnyHouse(x, y); });
      if (p) { setT(p.x, p.y, T.CORPSE); setAmt(p.x, p.y, 1); }
    }
    worldDirty = true;
    toast('餐馆歇业，剩饭没有了', 'warn');
  },
  bait: function (spot) {
    for (let k = 0; k < 5; k++) {
      const x = clamp(spot.tx + ri(-5, 5), 3, W - 4), y = clamp(spot.ty + ri(-5, 5), 3, H - 4);
      if (getT(x, y) === T.GROUND) { setT(x, y, T.POISON); setAmt(x, y, 1); }
    }
    worldDirty = true;
    toast('墙角多了绿色的毒饵站', 'warn');
  },
  camera: function (spot) {
    spawnPropsAround('cctv', spot, 3, 5, 0);
    worldDirty = true;
    toast('摄像头在墙角眨着红点', 'warn');
  }
};
let fireFxT = 0;

/* =========================================================================
   突变 / 成就 / 亮物
   ========================================================================= */
