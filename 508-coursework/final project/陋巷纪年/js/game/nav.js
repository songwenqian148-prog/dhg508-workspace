'use strict';
/* =========================================================================
   陋巷纪年 · game/nav —— 格子上的 BFS 寻路

   之前 AI 只会朝目标直线走，撞上墙就贴着墙磨，永远到不了。
   现在按格子做 BFS（46×46，最多 2100 格），每只动物自己缓存一条路径，
   目标换了或超过 1.5 秒才重算。
   ========================================================================= */
const NAV = {
  prev: new Int32Array(W * H),
  seen: new Int32Array(W * H),
  queue: new Int32Array(W * H),
  stamp: 0
};

function navWalk(x, y, climber) {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false;
  return walkableFor(x + 0.5, y + 0.5, climber);
}

/* 返回从 (sx,sz) 到 (tx,tz) 的路径点（世界坐标，不含起点），失败返回 null */
function navPath(sx, sz, tx, tz, climber) {
  const gx = clamp(Math.floor(tx), 1, W - 2), gy = clamp(Math.floor(tz), 1, H - 2);
  let sx0 = clamp(Math.floor(sx), 1, W - 2), sy0 = clamp(Math.floor(sz), 1, H - 2);
  if (!navWalk(gx, gy, climber)) {
    // 目标不可走：找附近一格
    let found = false;
    for (let r = 1; r <= 3 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          if (navWalk(gx + dx, gy + dy, climber)) { /* 近似 */ found = true; }
        }
      }
    }
    if (!found) return null;
  }
  if (sx0 === gx && sy0 === gy) return [{ x: tx, z: tz }];

  NAV.stamp++;
  const stamp = NAV.stamp;
  const start = sy0 * W + sx0, goal = gy * W + gx;
  NAV.seen[start] = stamp;
  NAV.prev[start] = -1;
  let head = 0, tail = 0;
  NAV.queue[tail++] = start;
  let found = -1;
  while (head < tail) {
    const cur = NAV.queue[head++];
    if (cur === goal) { found = cur; break; }
    const cx = cur % W, cy = (cur / W) | 0;
    for (let d = 0; d < 4; d++) {
      const nx = cx + (d === 0 ? 1 : d === 1 ? -1 : 0);
      const ny = cy + (d === 2 ? 1 : d === 3 ? -1 : 0);
      if (!navWalk(nx, ny, climber)) continue;
      const ni = ny * W + nx;
      if (NAV.seen[ni] === stamp) continue;
      NAV.seen[ni] = stamp;
      NAV.prev[ni] = cur;
      NAV.queue[tail++] = ni;
      if (tail >= NAV.queue.length) break;
    }
  }
  if (found < 0) return null;

  // 回溯成路径点，再压掉共线的中间点
  const pts = [];
  let cur = found;
  let guard = 0;
  while (cur >= 0 && guard++ < 300) {
    const cx = cur % W, cy = (cur / W) | 0;
    pts.push({ x: cx + 0.5, z: cy + 0.5 });
    cur = NAV.prev[cur];
  }
  pts.reverse();
  // 去掉起点
  if (pts.length > 1) pts.shift();
  // 只保留拐点
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i - 1] || { x: sx, z: sz };
    const b = pts[i];
    const c = pts[i + 1];
    if (!c) { out.push(b); break; }
    const d1x = Math.sign(b.x - a.x), d1z = Math.sign(b.z - a.z);
    const d2x = Math.sign(c.x - b.x), d2z = Math.sign(c.z - b.z);
    if (d1x !== d2x || d1z !== d2z) out.push(b);
  }
  if (!out.length) out.push(pts[pts.length - 1]);
  out.push({ x: tx, z: tz });
  return out;
}

function navClear(e) {
  e._nav = null;
  e._navGoal = null;
  e._navT = 0;
}

/* 返回下一个要走的点（世界坐标），失败返回 null */
function navNext(e, tx, tz, climber) {
  const key = Math.floor(tx) + ',' + Math.floor(tz);
  const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  if (!e._nav || e._navGoal !== key || (t - (e._navT || 0)) > 1.5) {
    const p = navPath(e.x, e.z, tx, tz, climber);
    e._nav = p;
    e._navGoal = key;
    e._navT = t;
    e._navI = 0;
  }
  if (!e._nav || !e._nav.length) return null;
  let wp = e._nav[e._navI || 0];
  // 到达当前路点就推进
  let guard = 0;
  while (wp && Math.hypot(wp.x - e.x, wp.z - e.z) < 0.28 && guard++ < 8) {
    e._navI = (e._navI || 0) + 1;
    wp = e._nav[e._navI];
  }
  return wp || null;
}
