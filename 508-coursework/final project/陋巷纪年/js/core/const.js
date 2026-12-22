'use strict';
/* =========================================================================
   陋巷纪年 · core/const —— 世界尺寸、地形枚举、地图数组、取格函数
   ========================================================================= */
const W = 46, H = 46, NT = W * H;
const GROUND_Y = 0.2;

const T = {
  EMPTY: 0, GROUND: 1, DIRT: 2, WALL: 3, WOOD: 4, FOOD: 5, WATER: 6, PADDY: 7,
  RUBBLE: 8, FIRE: 9, TOXIC: 10, POISON: 11, CORPSE: 12, TRAP: 13, PIPE: 14,
  NEST: 15, TREE: 16, CRATE: 17, BARRIER: 18
};
const TILE_WALK = [0,1,1,0,1,1,1,1,1,0,1,1,1,1,1,1,0,0,0];
const TILE_SLOW = [1,1,1,1,1,1,0.76,0.72,0.86,1,0.92,1,1,1,1,1,1,1,1];
const TILE_PAL = ['empty','ground','dirt','wall','wood','food','water','paddy','rubble','fire','toxic','poison',
  'corpse','trap','pipe','nest','leaf','crate','barrier'];

const map = new Uint8Array(NT);      // 地表类型
const under = new Uint8Array(NT);    // 移除后恢复的类型
const meta = new Uint8Array(NT);     // 1=封仓 2=事件区域 4=可啃咬
const tileAmt = new Float32Array(NT);// 食物/水/尸体数量
const wallHouse = new Int16Array(NT).fill(-1); // 该格墙属于哪座房子

let scene, camera, renderer, hemi, sun, fill, moon;
let matGround, matWall, matProp, matRoof, matWater, matGlow, matCyl, matTree, matLeaf, matOuter, matBark, matSack, matJar, matCrate, matTile;
let groundMesh = null, waterMesh = null, wallMesh = null, roofMesh = null, propMesh = null,
    cylMesh = null, glowMesh = null, treeMesh = null, leafMesh = null, outerMesh = null,
    barkMesh = null, sackMesh = null, jarMesh = null, crateMesh = null, tileMesh = null, panMesh = null;
let groundGeo = null;

const ZERO_M = new THREE.Matrix4().makeScale(0.0001, 0.0001, 0.0001);
const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const camPos = { x: 0, y: 8, z: 0 };
let worldDirty = true, rebuildCd = 0;
let nightMix = 0;

/* ---------- 实例数据 ---------- */
let wallList = [];      // {ti,x,y,z,h,c}
let wallIdxOf = new Int32Array(NT).fill(-1);
let wallMats = [];      // 每实例矩阵
let roofList = [];      // {x,y,z,sx,sy,sz,rx,rz,c,house}
let roofMats = [];
let propList = [];      // {x,y,z,sx,sy,sz,rx,ry,rz,c,house,oc}
let propMats = [];
let cylList = [];       // {x,y,z,r,h,c,oc}
let cylMats = [];
let barkList = [];      // 树干 / 树枝（树皮贴图）
let barkMats = [];
let sackList = [];      // 粮袋（麻袋）
let jarList = [];       // 陶罐 / 缸（车削）
let tileList = [];      // 瓦垄（半圆筒）
let panList = [];       // 板瓦（平的条）
let crateList = [];     // 木箱（圆角方块）
let sackMats = [];
let jarMats = [];
let tileMats = [];
let panMats = [];
let crateMats = [];
let glowList = [];      // {x,y,z,sx,sy,sz,ry,c,fire,torch,kind}
let glowMats = [];
let treeList = [];      // {x,y,z,sx,sy,sz,ry,c,oc}
let treeMats = [];
let leafList = [];      // {x,y,z,r,c}
let leafMats = [];
let propIdx = 0, cylIdx = 0, glowIdx = 0, treeIdx = 0, roofIdx = 0, leafIdx = 0;

const houseRects = [];

/* ---------- 装饰物 / 剧情布景 ---------- */
const propScenes = [];   // {type,x,y,rot,scale,id}
const fires = [];

/* ---------- 数学 ---------- */
function rand(a, b) { return a + Math.random() * (b - a); }
function ri(a, b) { return Math.floor(rand(a, b + 1)); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist2(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); }
function idx(x, y) { return y * W + x; }
function inMap(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
function getT(x, y) { return inMap(x, y) ? map[idx(x, y)] : T.WALL; }
function setT(x, y, t, u) {
  if (!inMap(x, y)) return;
  const i = idx(x, y);
  map[i] = t;
  if (u !== undefined) under[i] = u;
  worldDirty = true;
}
function setAmt(x, y, v) { if (!inMap(x, y)) return; tileAmt[idx(x, y)] = v; worldDirty = true; }
function walkT(x, y) { return inMap(x, y) && TILE_WALK[map[idx(x, y)]] === 1; }
function tileAtPos(px, pz) { return getT(Math.floor(px), Math.floor(pz)); }
function heightAtPos(px, pz) {
  const t = tileAtPos(px, pz);
  if (t === T.WATER) return GROUND_Y - 0.1;
  if (t === T.EMPTY) return 0;
  return GROUND_Y;
}
function fillAll(t) {
  map.fill(t); under.fill(t); meta.fill(0); tileAmt.fill(0);
  wallHouse.fill(-1);
  worldDirty = true;
}
function fillR(t, x0, y0, x1, y1) {
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) setT(i, j, t);
}

/* =========================================================================
   程序化纹理（灰阶细节 + 顶点/实例染色）
   ========================================================================= */
