'use strict';
/* =========================================================================
   陋巷纪年 · game/state —— 全局状态、名字、基因、通用工具、寻路与地形查询
   ========================================================================= */
const DAY_LEN = 92;
const NAMES = ['灰芥', '短尾', '疤耳', '夜行', '尘尘', '墨斗', '缺齿', '灰哨', '白须', '褶耳', '青灰', '煤球',
  '残爪', '雾眼', '杂毛', '细骨', '塌耳', '孤星', '铁尾', '霜灰', '老灶', '哑弹', '锈钉', '碎米'];
const GENE_LAB = { speed: '速度', hungerRes: '耐饿', diseaseRes: '抗病', stealth: '隐匿', toxinRes: '耐毒' };

let state = 'title', paused = false, eraIdx = 0;
let player = null, partner = null;
let cats = [], humans = [], mechs = [], sonics = [], temps = [], droneObj = null, warnings = [];
let nest = { alive: false, tx: 0, ty: 0, level: 0, store: 0, preg: false, pregT: 0, pregCd: 0, pups: [], starveT: 0 };
let worldTime = 0, day = 0, isNight = false;
let gens = [], chronL = [], feedL = [];
let pupsBorn = 0, deaths = 0, memories = 0, memBank = 0, totalWitnessed = 0;
let mutations = [], hoard = [], achievements = {};
let combo = 0, comboT = 0, maxCombo = 0;
let activeEvents = [], eraTime = 0, eventQueue = [], retryQueue = [];
let witnessed = [];
let flags = { sealedLoot: false, nineUsed: false, retreat: false };
let plague = 0, plagueStage = 0;
let spawnPos = { x: W / 2, z: H / 2 };
let camAz = 0.9, camPitch = 0.99, camDist = 7.2;
const camCur = { x: W / 2, y: 0.2, z: H / 2 };
let observeCam = null;
let camFreeze = null;
let keys = {}, dragging = false, wantAct = false, chan = null;
let hudT = 0, miniT = 0;
let evtT = 22, flavorT = 30, shake = 0, sceneReady = false;
let pendingMutation = false, mutationQueue = 0, runId = 0;
let lastEraGoalDone = false;

const $ = (id) => document.getElementById(id);

/* ================= 基础工具 ================= */
function currentYear() {
  const perYear = (typeof DAYS_PER_YEAR !== 'undefined') ? DAYS_PER_YEAR : 1;
  return Math.round(ERAS[eraIdx].year + Math.floor(day / perYear) * ERAS[eraIdx].ypd);
}
function seasonChar() { return ['春', '夏', '秋', '冬'][Math.floor(day) % 4]; }
function popCount() { return (player && player.alive ? 1 : 0) + nest.pups.length + (partner ? 1 : 0); }
function randomGenes() { return { speed: rand(0.2, 0.5), hungerRes: rand(0.2, 0.5), diseaseRes: rand(0.2, 0.5), stealth: rand(0.2, 0.5), toxinRes: rand(0.2, 0.5) }; }
function mutateGenes(g) {
  const n = Object.assign({}, g);
  const ks = Object.keys(GENE_LAB);
  const times = ri(1, 2);
  for (let i = 0; i < times; i++) {
    const k = pick(ks);
    n[k] = clamp(n[k] + (Math.random() < 0.5 ? -1 : 1) * rand(0.06, 0.18), 0.05, 0.95);
  }
  return n;
}
function hasMut(id) { return mutations.indexOf(id) >= 0; }
function addMut(id) { if (!hasMut(id)) mutations.push(id); }
function toast(txt, cls) { UI.toast(txt, cls); }
function chron(txt) { chronL.unshift({ y: currentYear(), txt: txt }); if (chronL.length > 120) chronL.length = 120; }
function feedLine(txt, witnessedFlag) { feedL.unshift({ y: currentYear(), txt: txt, wit: !!witnessedFlag }); if (feedL.length > 40) feedL.length = 40; UI.renderFeed(); }
function showBanner(t, s, dur) { UI.banner(t, s, dur); }

function walkableFor(px, pz, climber) {
  const x = Math.floor(px), y = Math.floor(pz);
  if (!inMap(x, y)) return false;
  const t = map[idx(x, y)];
  if (!TILE_WALK[t]) return false;
  if (!climber && (t === T.PIPE)) return false;
  return true;
}
function tryMove(e, vx, vz, dt, climber) {
  const r = e.radius || 0.14;
  if (vx !== 0) {
    const nx = e.x + vx * dt, sx = Math.sign(vx);
    if (walkableFor(nx + sx * r, e.z - r, climber) && walkableFor(nx + sx * r, e.z + r, climber)) e.x = nx;
  }
  if (vz !== 0) {
    const nz = e.z + vz * dt, sz = Math.sign(vz);
    if (walkableFor(e.x - r, nz + sz * r, climber) && walkableFor(e.x + r, nz + sz * r, climber)) e.z = nz;
  }
  e.x = clamp(e.x, 0.6, W - 0.6);
  e.z = clamp(e.z, 0.6, H - 0.6);
}
function moveToward(e, tx, tz, speed, dt, climber) {
  const dx = tx - e.x, dz = tz - e.z;
  const l = Math.sqrt(dx * dx + dz * dz);
  if (l < 0.06) return true;

  // 中远距离先走 BFS 路径，避开墙
  let ax = tx, az = tz;
  if (l > 0.6 && typeof navNext === 'function') {
    const wp = navNext(e, tx, tz, climber);
    if (wp) { ax = wp.x; az = wp.z; }
  }
  let ddx = ax - e.x, ddz = az - e.z;
  let dl = Math.sqrt(ddx * ddx + ddz * ddz) || 1;
  const px = e.x, pz = e.z;
  tryMove(e, ddx / dl * speed, ddz / dl * speed, dt, climber);
  e.face = Math.atan2(ddx, ddz);

  // 贴墙：沿着墙切向滑，而不是一直往里顶
  let moved = Math.hypot(e.x - px, e.z - pz);
  if (moved < speed * dt * 0.25) {
    const base = Math.atan2(ddx, ddz);
    for (const off of [0.9, -0.9, 1.7, -1.7, 2.4, -2.4]) {
      const a = base + off;
      const nx = e.x + Math.sin(a) * 0.4, nz = e.z + Math.cos(a) * 0.4;
      if (!walkableFor(nx, nz, climber)) continue;
      tryMove(e, Math.sin(a) * speed, Math.cos(a) * speed, dt, climber);
      const m2 = Math.hypot(e.x - px, e.z - pz);
      if (m2 > moved) { moved = m2; e.face = a; }
      break;
    }
  }

  // 还是没动：计时，先换目标，卡久了直接脱困
  if (moved < speed * dt * 0.15) {
    e.bumpT = (e.bumpT || 0) + dt;
    if (e.bumpT > 0.45) {
      e.bumpT = 0;
      if (typeof navClear === 'function') navClear(e);
      if (e.stuckT === undefined) e.stuckT = 0;
      e.stuckT += 0.45;
      if (e.stuckT > 1.0 && typeof unstuckEntity === 'function') unstuckEntity(e);
      return true;
    }
  } else {
    e.bumpT = 0;
    e.stuckT = 0;
  }
  return l < speed * dt;
}
/* 卡进墙里：找最近的可走格把人/猫挪出来 */
function unstuckEntity(e) {
  const climber = !!e.climber;
  if (walkableFor(e.x, e.z, climber)) return false;
  const tx = Math.round(e.x), tz = Math.round(e.z);
  for (let r = 1; r <= 4; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const x = tx + dx, z = tz + dy;
        if (x < 1 || z < 1 || x > W - 2 || z > H - 2) continue;
        if (!walkableFor(x + 0.5, z + 0.5, climber)) continue;
        e.x = x + 0.5;
        e.z = z + 0.5;
        if (typeof navClear === 'function') navClear(e);
        e.bumpT = 0;
        return true;
      }
    }
  }
  return false;
}
function newWp(e, rad) {
  for (let k = 0; k < 40; k++) {
    const x = clamp(e.hx + rand(-rad, rad), 2, W - 3), y = clamp(e.hz + rand(-rad, rad), 2, H - 3);
    if (!walkableFor(x, y, e.climber)) continue;
    // 目标必须真的走得到（隔着一堵墙的院子不算）
    if (typeof navPath === 'function' && navPath(e.x, e.z, x + 0.5, y + 0.5, e.climber) === null) continue;
    e.wx = x; e.wz = y; return;
  }
  e.wx = e.hx; e.wz = e.hz;
}
function randWalkable(pred) {
  for (let k = 0; k < 900; k++) {
    const x = ri(2, W - 3), y = ri(2, H - 3);
    if (TILE_WALK[map[idx(x, y)]] === 1 && (!pred || pred(x, y))) return { x: x, y: y };
  }
  return null;
}
function farFromSpawn(min) { return (x, y) => dist2(x + 0.5, y + 0.5, spawnPos.x, spawnPos.z) > min; }
function borderWall() {
  for (let i = 0; i < W; i++) { setT(i, 0, T.WALL); setT(i, H - 1, T.WALL); }
  for (let j = 0; j < H; j++) { setT(0, j, T.WALL); setT(W - 1, j, T.WALL); }
}
function setTileSafe(x, y, t) {
  if (!inMap(x, y)) return;
  if (x <= 0 || y <= 0 || x >= W - 1 || y >= H - 1) return;
  setT(x, y, t);
}
function inAnyHouse(x, y) {
  for (const r of houseRects) if (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1) return true;
  return false;
}

/* ================= 房屋 / 世界生成 ================= */
