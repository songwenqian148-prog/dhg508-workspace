"""Fix wall-hugging: wall-slide steering, unstuck escape, cats path on ground."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel, old, new, label, count=1):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    p.write_text(t.replace(old, new, count), encoding="utf-8", newline="")
    print(f"  ok: {label}")


# 1) 卡进实体格时脱困
patch("js/game/state.js",
      "function newWp(e, rad) {",
      """/* 卡进墙里：找最近的可走格把人/猫挪出来 */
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
function newWp(e, rad) {""", "unstuck function")

# 2) newWp 只挑「走得到」的目标
patch("js/game/state.js",
      """function newWp(e, rad) {
  for (let k = 0; k < 40; k++) {
    const x = clamp(e.hx + rand(-rad, rad), 2, W - 3), y = clamp(e.hz + rand(-rad, rad), 2, H - 3);
    if (walkableFor(x, y, e.climber)) { e.wx = x; e.wz = y; return; }
  }
  e.wx = e.hx; e.wz = e.hz;
}""",
      """function newWp(e, rad) {
  for (let k = 0; k < 40; k++) {
    const x = clamp(e.hx + rand(-rad, rad), 2, W - 3), y = clamp(e.hz + rand(-rad, rad), 2, H - 3);
    if (!walkableFor(x, y, e.climber)) continue;
    // 目标必须真的走得到（隔着一堵墙的院子不算）
    if (typeof navPath === 'function' && navPath(e.x, e.z, x + 0.5, y + 0.5, e.climber) === null) continue;
    e.wx = x; e.wz = y; return;
  }
  e.wx = e.hx; e.wz = e.hz;
}""", "newWp reachable")

# 3) moveToward：贴墙时切向滑走，卡太久就脱困
old_mt = """function moveToward(e, tx, tz, speed, dt, climber) {
  const dx = tx - e.x, dz = tz - e.z;
  const l = Math.sqrt(dx * dx + dz * dz);
  if (l < 0.06) return true;

  // 远距离先走 BFS 路径，避开墙
  let ax = tx, az = tz;
  if (l > 1.2 && typeof navNext === 'function') {
    const wp = navNext(e, tx, tz, climber);
    if (wp) { ax = wp.x; az = wp.z; }
  }
  const ddx = ax - e.x, ddz = az - e.z;
  const dl = Math.sqrt(ddx * ddx + ddz * ddz) || 1;
  const px = e.x, pz = e.z;
  tryMove(e, ddx / dl * speed, ddz / dl * speed, dt, climber);
  e.face = Math.atan2(ddx, ddz);

  // 卡住了：清路径并告诉调用者"到了"（让它换目标）
  const moved = Math.hypot(e.x - px, e.z - pz);
  if (moved < speed * dt * 0.2) {
    e.stuckT = (e.stuckT || 0) + dt;
    if (e.stuckT > 0.7) {
      e.stuckT = 0;
      if (typeof navClear === 'function') navClear(e);
      return true;
    }
  } else {
    e.stuckT = 0;
  }
  return l < speed * dt;
}"""

new_mt = """function moveToward(e, tx, tz, speed, dt, climber) {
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
}"""

patch("js/game/state.js", old_mt, new_mt, "moveToward wall-slide")

# 4) 猫走地面路径（不再把墙当路）
patch("js/game/ai.js",
      "    moveToward(c, c.wx, c.wz, 1.9, dt, true);",
      "    moveToward(c, c.wx, c.wz, 1.9, dt, false);", "cat fed ground")
patch("js/game/ai.js",
      "    if (moveToward(c, c.wx, c.wz, spd, dt, true)) newWp(c, 7);",
      "    if (moveToward(c, c.wx, c.wz, spd, dt, false)) newWp(c, 7);", "cat patrol ground")
patch("js/game/ai.js",
      "      moveToward(c, player.x, player.z, spd, dt, true);",
      "      moveToward(c, player.x, player.z, spd, dt, false);", "cat chase ground")

# 5) 每帧兜底：谁卡进实体格就挪出来
patch("js/game/ai.js",
      "function syncEntity(e, dt) {\n  const rig = e.rig;\n  if (!rig) return;",
      """function syncEntity(e, dt) {
  if (typeof unstuckEntity === 'function' && e.bumpT > 0.9) unstuckEntity(e);
  const rig = e.rig;
  if (!rig) return;""", "sync unstuck")

print("done")
