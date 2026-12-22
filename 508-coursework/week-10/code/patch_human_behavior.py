"""Human behavior v2: vision cone, hearing, alert/search state."""

from pathlib import Path

p = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年" / "js" / "game" / "ai.js"
t = p.read_text(encoding="utf-8")

if "function canDetect" not in t:
    helper = '''
/* 人怎么发现鼠：视锥 + 听觉 + 藏匿 + 夜里的视力 */
function canDetect(h, k) {
  if (!player || !player.alive) return false;
  if (player.hidden || (typeof player.hideT !== 'undefined' && player.hideT > 0)) return false;

  const d = Math.hypot(player.x - h.x, player.z - h.z);
  let range = detectR(k.det);
  if (isNight) range *= 0.78;
  if (player.carrying > 0) range += 0.6;     // 叼着东西，目标更大
  if (player.hp < 40) range += 0.4;           // 伤了，跑得慢、味道重

  if (d < 1.7) return true;                   // 太近，躲不开
  if (d > range) return false;

  // 视锥：正前方约 108 度
  const ang = Math.atan2(player.x - h.x, player.z - h.z);
  const facing = (typeof h.rot === 'number') ? h.rot : 0;
  let diff = Math.abs(((ang - facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  if (diff < Math.PI * 0.6) return true;

  // 听觉：叼着东西、或在很近的地方，不看也能听见
  if (player.carrying > 0 && d < range * 0.8) return true;
  return false;
}

'''
    t = t.replace("function updateHuman(h, dt) {", helper + "function updateHuman(h, dt) {", 1)

# 巡逻发现：用 canDetect，并记住最后看见的位置
old_detect = """    if (player.alive && dist2(h.x, h.z, player.x, player.z) < detectR(k.det)) {
      h.state = 'chase'; h.chaseT = 4.5; h.cue = 1;
      sfx('alert');
      if (Math.random() < 0.5) toast('有人发现了你', 'warn');
    }"""
new_detect = """    if (canDetect(h, k)) {
      h.state = 'chase'; h.chaseT = 4.5; h.cue = 1;
      h.lastX = player.x; h.lastZ = player.z;
      sfx('alert');
      if (Math.random() < 0.5) toast('有人发现了你', 'warn');
    }"""
if old_detect in t:
    t = t.replace(old_detect, new_detect, 1)
    print("ok: detection")
else:
    print("MISS: detection")

# 追丢之后：先去最后看见的地方找一圈（alert），再回家
old_lost = "      if (h.chaseT <= 0 || dist2(h.x, h.z, h.hx, h.hz) > 16) h.state = 'return';"
new_lost = """      if (h.chaseT <= 0 || dist2(h.x, h.z, h.hx, h.hz) > 16) {
        h.state = 'alert'; h.alertT = 5;
        if (typeof h.lastX !== 'number') { h.lastX = player.x; h.lastZ = player.z; }
      }"""
if old_lost in t:
    t = t.replace(old_lost, new_lost, 1)
    print("ok: lost->alert")
else:
    print("MISS: lost")

# 插入 alert 分支（在 patrol 之前）
anchor = "  } else if (h.state === 'patrol') {"
alert_branch = """  } else if (h.state === 'alert') {
    h.alertT = (h.alertT || 0) - dt;
    const lx = (typeof h.lastX === 'number') ? h.lastX : h.x;
    const lz = (typeof h.lastZ === 'number') ? h.lastZ : h.z;
    if (dist2(h.x, h.z, lx, lz) > 0.8) {
      moveToward(h, lx, lz, k.spd * 0.95, dt, false);
      moving = true;
    } else {
      h.rot = (h.rot || 0) + dt * 1.8;   // 原地张望
    }
    if (player.alive && dist2(h.x, h.z, player.x, player.z) < detectR(k.det) * 0.85) {
      h.state = 'chase'; h.chaseT = 4;
      h.lastX = player.x; h.lastZ = player.z;
    }
    if (h.alertT <= 0) h.state = 'return';
  } else if (h.state === 'patrol') {"""
if "h.state === 'alert'" not in t:
    t = t.replace(anchor, alert_branch, 1)
    print("ok: alert branch")
else:
    print("already: alert branch")

p.write_text(t, encoding="utf-8", newline="")
print("done")
