'use strict';
/* =========================================================================
   陋巷纪年 · game/world-gen —— 房屋/街道生成、泥地、散布、街角杂物
   ========================================================================= */
function canPlace(x0, y0, w, h, pad) {
  const p = pad === undefined ? 1 : pad;
  for (const r of houseRects) {
    if (x0 - p <= r.x1 && x0 + w - 1 + p >= r.x0 && y0 - p <= r.y1 && y0 + h - 1 + p >= r.y0) return false;
  }
  return true;
}
function makeHouse(x0, y0, w, h, opt) {
  opt = opt || {};
  if (!canPlace(x0, y0, w, h, opt.pad === undefined ? 1 : opt.pad)) return null;
  const wallH = opt.wallH || 1.72;
  const doors = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = x0 + i, py = y0 + j;
    const edge = (i === 0 || i === w - 1 || j === 0 || j === h - 1);
    if (edge) {
      const door = opt.door && (
        (opt.door === 's' && j === h - 1 && (i === 1 || i === 2)) ||
        (opt.door === 'n' && j === 0 && (i === 1 || i === 2)) ||
        (opt.door === 'w' && i === 0 && (j === 1 || j === 2)) ||
        (opt.door === 'e' && i === w - 1 && (j === 1 || j === 2))
      );
      if (door) doors.push({ x: px, z: py });
      setT(px, py, door ? T.WOOD : T.WALL);
    } else {
      setT(px, py, T.WOOD);
    }
  }
  if (opt.ruin) {
    for (let k = 0; k < Math.floor(w * h * 0.16); k++) {
      const px = x0 + ri(0, w - 1), py = y0 + ri(0, h - 1);
      if (TILE_WALK[getT(px, py)]) setT(px, py, T.RUBBLE);
    }
  }
  for (let k = 0; k < (opt.food || 0); k++) {
    const fx = ri(x0 + 1, x0 + w - 2), fy = ri(y0 + 1, y0 + h - 2);
    if (TILE_WALK[getT(fx, fy)] === 1) {
      setT(fx, fy, T.FOOD, T.WOOD);
      setAmt(fx, fy, ri(6, 10));
      if (opt.sealed) meta[idx(fx, fy)] = 1;
    }
  }
  if (opt.cross) {
    addProp('plasterCross', opt.crossX !== undefined ? opt.crossX : x0 + 1, opt.crossY !== undefined ? opt.crossY : y0, 0);
  }
  const r = { x0: x0, y0: y0, x1: x0 + w - 1, y1: y0 + h - 1, h: wallH, noRoof: !!opt.noRoof, doors: doors };
  houseRects.push(r);
  return r;
}
function makeStreets(verticalX, horizontalY, w) {
  for (let y = 2; y < H - 2; y++) for (let x = verticalX; x < verticalX + w; x++) setT(x, y, T.GROUND);
  for (let x = 2; x < W - 2; x++) for (let y = horizontalY; y < horizontalY + w; y++) setT(x, y, T.GROUND);
}
function makeDirtPatches(n, minDist) {
  const spots = [];
  for (let k = 0; k < n; k++) {
    let best = null, bestScore = -1;
    for (let tries = 0; tries < 160; tries++) {
      const x = ri(7, W - 8), y = ri(7, H - 8);
      if (getT(x, y) !== T.GROUND) continue;
      if (inAnyHouse(x, y)) continue;
      if (dist2(x + 0.5, y + 0.5, W / 2, H / 2) < (minDist || 0)) continue;
      if (dist2(x + 0.5, y + 0.5, spawnPos.x, spawnPos.z) < 3) continue;
      let open = 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx === 0 && dy === 0) continue;
        if (walkableFor(x + dx + 0.5, y + dy + 0.5, true)) open++;
      }
      if (open > bestScore) { bestScore = open; best = { x: x, y: y, open: open }; }
      if (open >= 18) break;
    }
    if (best) {
      setT(best.x, best.y, T.DIRT);
      spots.push({ x: best.x, y: best.y, open: best.open });
    }
  }
  spots.sort(function (a, b) { return b.open - a.open; });
  return spots;
}
function scatterTile(type, n, pred, amt) {
  for (let k = 0; k < n; k++) {
    const p = randWalkable(pred);
    if (p) { setT(p.x, p.y, type); if (amt) setAmt(p.x, p.y, amt); }
  }
}
function place(type, x, y, rot, scale) { if (inMap(x, y)) addProp(type, x, y, rot || 0, scale || 1); }
function decoLamps(type, spots) { for (const s of spots) place(type, s.x, s.y); }

/* 街角杂物：让巷子像有人住过，而不是空地图 */
const DRESS = {
  song: ['lantern', 'barrel', 'jar', 'crate', 'bench', 'cart', 'haystack', 'bannerStick', 'drum', 'stall'],
  plague1347: ['barrel', 'crate', 'coffin', 'brazier', 'cart', 'jar'],
  ming1640: ['coffin', 'brazier', 'jar', 'crate', 'drum', 'incense', 'spearRack'],
  manchuria1910: ['snowPile', 'barrel', 'crate', 'stretcher', 'telegraph', 'brazier', 'barbedWire'],
  sparrows1958: ['grainSack', 'crate', 'haystack', 'cart', 'redFlag', 'bigWok', 'loudspeaker'],
  covid2020: ['trashBin', 'scooter', 'bikeShare', 'pottedPlant', 'signboard', 'acUnit', 'deliveryBox', 'fenceTape']
};
function streetDressing(e) {
  const list = DRESS[e.id] || [];
  if (!list.length) return;
  const cands = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    if (!TILE_WALK[getT(x, y)]) continue;
    if (inAnyHouse(x, y)) continue;
    let n = 0;
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const t = getT(x + d[0], y + d[1]);
      if (t === T.WALL || t === T.CRATE) n++;
    }
    if (n >= 1) cands.push({ x: x, y: y });
  }
  for (let i = cands.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = cands[i]; cands[i] = cands[j]; cands[j] = t;
  }
  const used = [];
  let placed = 0;
  // 中央空地也来点杂物，别让广场空空荡荡
  for (let k = 0; k < 9; k++) {
    const p = randWalkable(function (x, y) {
      return TILE_WALK[getT(x, y)] === 1 && !inAnyHouse(x, y) && dist2(x + 0.5, y + 0.5, W / 2, H / 2) < 11;
    });
    if (!p) continue;
    if (used.some(function (u) { return Math.abs(u.x - p.x) < 2 && Math.abs(u.y - p.y) < 2; })) continue;
    used.push(p);
    place(pick(list), p.x, p.y, rand(0, 3));
    placed++;
  }
  for (const c of cands) {
    if (placed >= 26) break;
    if (used.some(function (u) { return Math.abs(u.x - c.x) < 2 && Math.abs(u.y - c.y) < 2; })) continue;
    if (dist2(c.x + 0.5, c.y + 0.5, W / 2, H / 2) < 2) continue;
    used.push(c);
    place(pick(list), c.x, c.y, rand(0, 3));
    placed++;
  }
}

/* ================= 世界重建 ================= */
function rebuildWorldNow() {
  buildTerrain();
  buildProps();
  UI.drawMiniBase();
  worldDirty = false;
}

/* ================= 六个纪元的街区 ================= */
/* 在片区内铺满小院落，形成窄巷 */
function denseHouses(x0, y0, x1, y1, opt) {
  opt = opt || {};
  const w = opt.w || 6, h = opt.h || 5, gap = opt.gap === undefined ? 2 : opt.gap;
  let n = 0;
  for (let y = y0; y + h - 1 <= y1; y += h + gap) {
    for (let x = x0; x + w - 1 <= x1; x += w + gap) {
      if (opt.avoid && opt.avoid.some(function (r) { return x < r.x1 && x + w > r.x0 && y < r.y1 && y + h > r.y0; })) continue;
      const r = makeHouse(x, y, w, h, {
        door: pick(['n', 's', 'e', 'w']),
        food: Math.random() < (opt.foodP === undefined ? 0.55 : opt.foodP) ? ri(1, 2) : 0,
        ruin: Math.random() < (opt.ruinP || 0.12),
        sealed: !!(opt.sealedP && Math.random() < opt.sealedP),
        wallH: opt.wallH || 1.72
      });
      if (r) n++;
    }
  }
  return n;
}
