'use strict';
/* =========================================================================
   陋巷纪年 · core/prop-emit —— 墙、道具、圆柱、发光体、树冠的写入接口
   ========================================================================= */
function setWall(x, y, h, color, house) {
  const i = idx(x, y);
  wallIdxOf[i] = wallList.length;
  wallList.push({ ti: i, x: x + 0.5, y: GROUND_Y + h / 2, z: y + 0.5, h: h, c: color });
  if (house !== undefined) wallHouse[i] = house;
}
function pushProp(x, y, z, sx, sy, sz, c, opt) {
  const o = opt || {};
  propList.push({
    x: x, y: y, z: z, sx: sx, sy: sy, sz: sz,
    rx: o.rx || 0, ry: o.ry || 0, rz: o.rz || 0,
    c: c, house: o.house === undefined ? -1 : o.house,
    oc: !!o.oc, ocBox: o.ocBox || null
  });
}
function pushCyl(x, y, z, r, h, c, opt) {
  const o = opt || {};
  cylList.push({ x: x, y: y, z: z, r: r, h: h, c: c, rx: o.rx || 0, rz: o.rz || 0, oc: !!o.oc });
}
function pushBark(x, y, z, r, h, c, opt) {
  const o = opt || {};
  barkList.push({ x: x, y: y, z: z, r: r, h: h, c: c, rx: o.rx || 0, rz: o.rz || 0 });
}
function pushJar(x, y, z, r, h, c, opt) {
  const o = opt || {};
  jarList.push({ x: x, y: y, z: z, r: r, h: h, c: c, rx: o.rx || 0, rz: o.rz || 0 });
}
function pushTile(x, y, z, len, rx, c, r, rz) {
  tileList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, rz: rz || 0, c: c, r: r || 0.055 });
}
function pushPan(x, y, z, len, rx, rz, c) {
  panList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, rz: rz || 0, c: c });
}
function pushCrate(x, y, z, sx, sy, sz, c, opt) {
  const o = opt || {};
  crateList.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, ry: o.ry || 0, c: c });
}
function pushSack(x, y, z, r, c, opt) {
  const o = opt || {};
  sackList.push({ x: x, y: y, z: z, r: r, c: c, ry: o.ry || 0 });
}
function pushGlow(x, y, z, sx, sy, sz, c, opt) {
  const o = opt || {};
  glowList.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, ry: o.ry || 0, c: c, fire: !!o.fire, torch: !!o.torch, kind: o.kind || null, house: o.house === undefined ? -1 : o.house });
}
function pushTree(x, y, z, sx, sy, sz, c, ry, oc) {
  treeList.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, ry: ry || 0, c: c, oc: !!oc });
}
function pushLeaf(x, y, z, r, c) {
  leafList.push({ x: x, y: y, z: z, r: r, c: c });
}
function addRoofBox(x, y, z, sx, sy, sz, c, rx, rz, house) {
  roofList.push({ x: x, y: y, z: z, sx: sx, sy: sy, sz: sz, rx: rx || 0, rz: rz || 0, c: c, house: house === undefined ? -1 : house });
}
