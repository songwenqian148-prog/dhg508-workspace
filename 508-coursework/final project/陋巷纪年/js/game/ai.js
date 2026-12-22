'use strict';
/* =========================================================================
   陋巷纪年 · game/ai —— 猫/人/机械/无人机/警示圈更新
   ========================================================================= */
function syncEntity(e, dt) {
  if (typeof unstuckEntity === 'function' && e.bumpT > 0.9) unstuckEntity(e);
  const rig = e.rig;
  if (!rig) return;
  const th = heightAtPos(e.x, e.z);
  e.yv = e.yv === undefined ? th : lerp(e.yv, th, Math.min(1, dt * 10));
  rig.g.position.set(e.x, e.yv, e.z);
  if (e.face !== undefined) {
    let d = e.face - (e.rot || 0);
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    e.rot = (e.rot || 0) + d * Math.min(1, dt * 9);
    rig.g.rotation.y = e.rot;
  }
}
function updateCat(c, dt) {
  c.atkCd -= dt; c.cue -= dt;
  c.pupCd = (c.pupCd || 0) - dt;
  if (c.rig.cue) c.rig.cue.visible = c.cue > 0;
  const d = dist2(c.x, c.z, player.x, player.z);
  const R = detectR(5.2);
  let moving = false, spd = 1.35;
  if (c.state === 'fed') {
    c.fedT -= dt;
    moveToward(c, c.wx, c.wz, 1.9, dt, false);
    moving = true;
    if (c.fedT <= 0) { c.state = 'patrol'; newWp(c, 7); }
  } else if (c.state === 'patrol') {
    if (moveToward(c, c.wx, c.wz, spd, dt, false)) newWp(c, 7);
    moving = true;
    if (player.alive && d < R) { c.state = 'chase'; c.giveUp = 5.5; c.cue = 1; sfx('alert'); toast('一只野猫盯上了你', 'warn'); }
  } else {
    if (!player.alive) { c.state = 'patrol'; newWp(c, 7); }
    else {
      spd = 3.05;
      moveToward(c, player.x, player.z, spd, dt, false);
      moving = true;
      if (d < R * 0.7) c.giveUp = 5; else c.giveUp -= dt;
      if (c.giveUp <= 0 || dist2(c.x, c.z, c.hx, c.hz) > 19) { c.state = 'patrol'; newWp(c, 7); }
      if (d < 0.7 && c.atkCd <= 0) {
        hurtPlayer(16, '被野猫咬住后颈');
        c.atkCd = 1.6;
        knockPlayer(c.x, c.z, 1.7);
        c.state = 'patrol'; c.giveUp = 0; c.rig.curl = 1.2;
        newWp(c, 8);
      }
    }
  }
  if (nest.alive && nest.pups.length && c.state === 'patrol' && c.pupCd <= 0 &&
    dist2(c.x, c.z, nest.tx + 0.5, nest.ty + 0.5) < 1.15) {
    c.pupCd = 22;
    killPup(nest.pups[0], '被野猫叼走');
    c.state = 'fed'; c.fedT = 6; c.wx = nest.tx; c.wz = nest.ty;
  }
  if (tileAtPos(c.x, c.z) === T.TRAP) {
    c.hp -= 70;
    setT(Math.floor(c.x), Math.floor(c.z), T.RUBBLE);
    sfx('trap');
    if (c.hp <= 0) unlock('catTrap');
  }
  if (tileAtPos(c.x, c.z) === T.FIRE) c.hp -= 12 * dt;
  syncEntity(c, dt);
  animateCreature(c.rig, dt, moving, spd);
}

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

function updateHuman(h, dt) {
  h.atkCd -= dt; h.cue -= dt;
  if (h.temp) { h.temp -= dt; if (h.temp <= 0) { scene.remove(h.rig.g); humans.splice(humans.indexOf(h), 1); return; } }
  const k = HUMAN_KINDS[h.kind] || HUMAN_KINDS.peasant;
  let moving = false, spd = k.spd;
  if (h.rig.cue) h.rig.cue.visible = h.cue > 0;
  if (h.cross) {
    moveToward(h, h.x + h.cross.dx * 5, h.z + h.cross.dz * 5, k.spd * 1.1, dt, false);
    moving = true;
    if (player.alive && dist2(player.x, player.z, h.x, h.z) < 0.9) { hurtPlayer(k.dmg, k.cause); knockPlayer(h.x, h.z, 2); }
    if (h.x < 1.6 || h.z < 1.6 || h.x > W - 1.6 || h.z > H - 1.6) {
      scene.remove(h.rig.g); humans.splice(humans.indexOf(h), 1); return;
    }
  } else if (h.fleeing) {
    h.fleeT = (h.fleeT || 10) - dt;
    const tx = h.x < W / 2 ? 1.6 : W - 1.6;
    moveToward(h, tx, h.z, k.spd * 1.35, dt, false);
    moving = true;
    if (h.fleeT <= 0 || h.x < 2 || h.x > W - 2) {
      scene.remove(h.rig.g); humans.splice(humans.indexOf(h), 1); return;
    }
  } else if (h.state === 'alert') {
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
  } else if (h.state === 'patrol') {
    if (moveToward(h, h.wx, h.wz, spd, dt, false)) newWp(h, 6);
    moving = true;
    if (canDetect(h, k)) {
      h.state = 'chase'; h.chaseT = 4.5; h.cue = 1;
      h.lastX = player.x; h.lastZ = player.z;
      sfx('alert');
      if (Math.random() < 0.5) toast('有人发现了你', 'warn');
    }
  } else if (h.state === 'chase') {
    if (!player.alive || tileAtPos(player.x, player.z) === T.PIPE) h.state = 'return';
    else {
      spd = k.spd * 1.18;
      moveToward(h, player.x, player.z, spd, dt, false);
      moving = true;
      h.chaseT -= dt;
      if (dist2(h.x, h.z, player.x, player.z) < detectR(k.det) * 0.7) h.chaseT = 3;
      if (h.chaseT <= 0 || dist2(h.x, h.z, h.hx, h.hz) > 16) {
        h.state = 'alert'; h.alertT = 5;
        if (typeof h.lastX !== 'number') { h.lastX = player.x; h.lastZ = player.z; }
      }
      const d = dist2(h.x, h.z, player.x, player.z);
      if (d < 1.0 && h.atkCd <= 0) {
        hurtPlayer(k.dmg, k.cause);
        h.atkCd = 2.0;
        h.state = 'return';
        knockPlayer(h.x, h.z, 1.4);
      }
    }
  } else {
    if (moveToward(h, h.hx, h.hz, spd, dt, false)) { h.state = 'patrol'; newWp(h, 6); }
    moving = true;
  }
  if (tileAtPos(h.x, h.z) === T.TRAP) { h.hp -= 50; setT(Math.floor(h.x), Math.floor(h.z), T.RUBBLE); }
  if (tileAtPos(h.x, h.z) === T.FIRE) h.hp -= 12 * dt;
  if (h.hp <= 0) { scene.remove(h.rig.g); humans.splice(humans.indexOf(h), 1); return; }
  syncEntity(h, dt);
  animateCreature(h.rig, dt, moving, spd);
}
function updateMech(m, dt) {
  const len = dist2(m.ax, m.az, m.bx, m.bz) || 1;
  m.t += m.dir * dt * m.spd / len;
  if (m.t > 1) { m.t = 1; m.dir = -1; }
  if (m.t < 0) { m.t = 0; m.dir = 1; }
  m.x = lerp(m.ax, m.bx, m.t); m.z = lerp(m.az, m.bz, m.t);
  m.face = Math.atan2(m.bx - m.ax, m.bz - m.az) + (m.dir > 0 ? 0 : Math.PI);
  if (m.life) { m.life -= dt; if (m.life <= 0) { scene.remove(m.rig.g); mechs.splice(mechs.indexOf(m), 1); return; } }
  if (player.alive && dist2(player.x, player.z, m.x, m.z) < 0.85) {
    hurtPlayer(24 * (1 - getStat('defense')), '被清扫机械碾过');
    knockPlayer(m.x, m.z, 2.0);
  }
  syncEntity(m, dt);
  animateCreature(m.rig, dt, true, 1);
  if (m.rig.cue) m.rig.cue.visible = Math.sin(performance.now() * 0.01) > 0;
}
function updateSonic(s, dt) {
  s.pulseT -= dt;
  if (s.pulseT <= 0) {
    s.pulseT = 6 + rand(0, 3);
    s.ringT = 1.3;
    sfx('sonic');
    s.ring.visible = true;
    if (player.alive && dist2(player.x, player.z, s.x, s.z) < s.r) {
      player.stam = Math.max(0, player.stam - 12);
      player.fleeT = 1.2; player.fx = s.x; player.fz = s.z;
      hurtPlayer(4, '被超声波震得发晕');
      toast('超声波！耳朵要炸了', 'warn');
    }
  }
  if (s.ringT > 0) {
    s.ringT -= dt;
    const f = clamp(1 - s.ringT / 1.3, 0, 1);
    s.ring.scale.setScalar(Math.max(0.1, f * s.r));
    s.ring.material.opacity = 0.4 * (1 - f);
  } else s.ring.visible = false;
}
function updateDrone(dr, dt) {
  dr.cd -= dt;
  dr.x += dr.dx * 2.4 * dt;
  dr.z += dr.dz * 2.4 * dt;
  dr.rig.g.position.set(dr.x, GROUND_Y + 2.1 + Math.sin(performance.now() * 0.004) * 0.08, dr.z);
  dr.rig.g.rotation.y = Math.atan2(dr.dx, dr.dz);
  animateCreature(dr.rig, dt, false, 0);
  burst(dr.x, 1.9, dr.z, '#8a929c', 1, 0.3, 0.4);
  if (dr.x > W + 3 || dr.z > H + 3 || dr.x < -3 || dr.z < -3) {
    scene.remove(dr.rig.g); droneObj = null; return;
  }
  if (player.alive && dr.cd <= 0) {
    const r = 5.2 * (0.62 + player.scent / 100 * 0.5) * (player.hidden ? 0.65 : 1);
    if (dist2(dr.x, dr.z, player.x, player.z) < r) {
      dr.cd = 2.8;
      burst(dr.x, 2.0, dr.z, '#ff4030', 8, 1, 1);
      hurtPlayer(18, '被智能消杀无人机射中');
      toast('无人机发现了你！', 'warn');
    }
  }
}
function updateTemps(dt) {
  for (let i = temps.length - 1; i >= 0; i--) {
    const t = temps[i];
    t.x += t.dx * 1.2 * dt; t.z += t.dz * 1.2 * dt; t.life += dt;
    t.rig.g.position.set(t.x, GROUND_Y + 0.02, t.z);
    t.rig.g.rotation.y = Math.atan2(t.dx, t.dz);
    if (player.alive && dist2(player.x, player.z, t.x, t.z) < 0.8) { hurtPlayer(24, '被清扫机械碾过'); knockPlayer(t.x, t.z, 2); }
    if (t.x < -3 || t.z < -3 || t.x > W + 3 || t.z > H + 3 || t.life > 45) {
      scene.remove(t.rig.g); temps.splice(i, 1);
    }
  }
}
function updateWarnings(dt) {
  for (let i = warnings.length - 1; i >= 0; i--) {
    const w = warnings[i];
    w.t += dt;
    if (w.flash) {
      const f = clamp(w.t / w.dur, 0, 1);
      w.mesh.scale.setScalar(0.5 + f * w.r);
      w.mesh.material.opacity = 0.8 * (1 - f);
    } else {
      w.mesh.scale.setScalar(w.r * (0.8 + 0.25 * Math.sin(w.t * 12)));
      w.mesh.material.opacity = 0.35 + 0.25 * Math.sin(w.t * 12);
    }
    if (w.t >= w.dur) {
      scene.remove(w.mesh);
      warnings.splice(i, 1);
      if (w.onDone) w.onDone();
    }
  }
}

/* =========================================================================
   环境事件 / 年代趣事
   ========================================================================= */
function spawnDrone() {
  if (droneObj) return;
  const rig = buildDrone();
  scene.add(rig.g);
  droneObj = { x: -2, z: ri(4, H - 4), dx: 1, dz: 0, cd: 0, rig: rig };
  toast('智能消杀无人机升空！', 'warn');
  chron('无人机开始巡逻消杀');
}
