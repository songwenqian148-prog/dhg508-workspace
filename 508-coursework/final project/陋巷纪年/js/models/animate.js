'use strict';
/* =========================================================================
   陋巷纪年 · models/animate —— 角色动画与事件标记
   ========================================================================= */
function animateCreature(rig, dt, moving, speed, extra) {
  if (!rig) return;
  rig.t += dt;
  const t = rig.t;
  if (rig.type === 'rat') {
    const sp = moving ? clamp(speed / 4, 0.3, 1.6) : 0;
    rig.phase += dt * (moving ? 9 + sp * 7 : 0);
    const ph = rig.phase;
    for (let i = 0; i < rig.legs.length; i++) {
      const L = rig.legs[i];
      const off = (i === 0 || i === 3) ? 0 : Math.PI;
      L.hip.rotation.x = Math.sin(ph + off) * 0.62 * (moving ? 1 : 0.04);
      L.knee.rotation.x = -Math.max(0, Math.sin(ph + off + 0.6)) * 0.7 * (moving ? 1 : 0.05);
    }
    // 呼吸与起伏
    const br = Math.sin(t * 3.2) * 0.012;
    rig.body.scale.set(1 + br * 0.6, 1 + br, 1 + br * 0.4);
    rig.root.position.y = moving ? Math.abs(Math.sin(ph * 2)) * 0.012 : 0;
    // 头部动作：嗅探/环顾
    rig.head.rotation.x = Math.sin(t * 1.7) * 0.06 + (moving ? -0.04 : 0);
    rig.head.rotation.y = Math.sin(t * 0.9) * 0.22 + (extra && extra.headYaw ? extra.headYaw : 0);
    rig.head.position.z = 0.235 + Math.sin(t * 2.4) * 0.004;
    // 耳朵抖动
    rig.twitch -= dt;
    if (rig.twitch <= 0) { rig.twitch = rand(1.4, 4.5); rig.earTw = 1; }
    if (rig.earTw > 0) {
      rig.earTw -= dt * 4;
      const a = Math.sin(rig.earTw * 12) * 0.25 * Math.max(0, rig.earTw);
      rig.ears[0].rotation.z = 0.42 + a;
      rig.ears[1].rotation.z = -0.42 - a;
    }
    // 尾巴
    for (let i = 0; i < rig.tail.length; i++) {
      const p = rig.tail[i];
      p.rotation.y = Math.sin(t * 2.6 + i * 0.55) * 0.16 + Math.sin(ph * 0.8) * 0.04;
      p.rotation.x = (i === 0 ? -0.36 : 0.06) + Math.sin(t * 1.9 + i * 0.7) * 0.05;
    }
    // 胡须
    for (let i = 0; i < rig.whiskers.length; i++) {
      rig.whiskers[i].rotation.x = -0.15 - (i % 4) * 0.1 + Math.sin(t * 4 + i) * 0.05;
    }
    rig.carry.visible = !!(extra && extra.carry);
    if (rig.sit) {
      rig.root.position.y = -0.03;
      rig.legs[2].hip.rotation.x = -0.9; rig.legs[3].hip.rotation.x = -0.9;
    }
  } else if (rig.type === 'cat') {
    const sp = moving ? clamp(speed / 4, 0.3, 1.4) : 0;
    rig.phase += dt * (moving ? 7 + sp * 6 : 0);
    const ph = rig.phase;
    for (let i = 0; i < rig.legs.length; i++) {
      const L = rig.legs[i];
      const off = i === 0 ? 0 : (i === 1 ? Math.PI : (i === 2 ? Math.PI : 0));
      L.hip.rotation.x = Math.sin(ph + off) * 0.5 * (moving ? 1 : 0.03);
      L.knee.rotation.x = -Math.max(0, Math.sin(ph + off + 0.5)) * 0.6 * (moving ? 1 : 0.04);
    }
    // 走起来身体有起伏，背脊左右摆
    rig.body.scale.y = 1 + (moving ? Math.sin(ph * 2) * 0.02 : Math.sin(t * 2.4) * 0.012);
    rig.root.rotation.z = moving ? Math.sin(ph) * 0.02 : 0;
    // 头：先看玩家（如有），否则慢慢环顾
    const look = extra && extra.lookAt ? extra.lookAt : null;
    let yaw = Math.sin(t * 0.7) * 0.25;
    if (look) {
      const dx = look.x - rig.g.position.x, dz = look.z - rig.g.position.z;
      const want = Math.atan2(dx, dz) - rig.g.rotation.y;
      yaw = clamp(Math.atan2(Math.sin(want), Math.cos(want)) * 0.6, -0.8, 0.8);
    }
    rig.head.rotation.y += (yaw - rig.head.rotation.y) * Math.min(1, dt * 4);
    rig.head.rotation.x = Math.sin(t * 1.3) * 0.04;
    // 眨眼
    rig.blink -= dt;
    if (rig.blink <= 0) { rig.blink = rand(2.2, 6.5); rig.blinkT = 0.14; }
    if (rig.blinkT > 0) {
      rig.blinkT -= dt;
      const s = rig.blinkT > 0 ? 0.12 : 1;
      for (const e of rig.eyes) e.scale.y = (e.userData.sy || 1) * s;
    } else {
      for (const e of rig.eyes) e.scale.y = (e.userData.sy || 1);
    }
    // 尾：静止时上钩，走动时左右甩
    for (let i = 0; i < rig.tail.length; i++) {
      const p = rig.tail[i];
      p.rotation.y = Math.sin(t * 1.8 + i * 0.5) * (moving ? 0.22 : 0.12);
      p.rotation.x = (i === 0 ? -0.5 : 0.05) + (i >= rig.tail.length - 2 ? -0.12 : 0) + Math.sin(t * 1.4 + i * 0.6) * 0.03;
    }
    rig.curl = Math.max(0, rig.curl - dt);
    if (rig.curl > 0) {
      for (const p of rig.tail) p.rotation.x = 0.55;
    }
    if (rig.cue) rig.cue.rotation.y = t * 2;
  } else if (rig.type === 'human') {
    const sp = moving ? clamp(speed / 2.2, 0.4, 1.5) : 0;
    rig.phase += dt * (moving ? 5 + sp * 5 : 0);
    const ph = rig.phase;
    for (let i = 0; i < rig.legs.length; i++) {
      const L = rig.legs[i];
      const off = i === 0 ? 0 : Math.PI;
      L.hip.rotation.x = Math.sin(ph + off) * 0.42 * (moving ? 1 : 0.02);
      L.knee.rotation.x = -Math.max(0, Math.sin(ph + off + 0.5)) * 0.45 * (moving ? 1 : 0.02);
    }
    for (let i = 0; i < rig.arms.length; i++) {
      const A = rig.arms[i];
      const off = i === 0 ? Math.PI : 0;
      A.sh.rotation.x = Math.sin(ph + off) * 0.38 * (moving ? 1 : 0.03);
      A.elbow.rotation.x = -0.18 - Math.max(0, Math.sin(ph + off + 0.8)) * 0.3 * (moving ? 1 : 0.03);
    }
    rig.torso.position.y = 0.72 + (moving ? Math.abs(Math.sin(ph)) * 0.022 : Math.sin(t * 2.2) * 0.006);
    rig.torso.rotation.z = moving ? Math.sin(ph) * 0.02 : Math.sin(t * 0.9) * 0.006;
    // 站着时重心轻微左右换，走路时头略点
    rig.torso.rotation.x = moving ? -0.03 - Math.abs(Math.sin(ph)) * 0.02 : Math.sin(t * 0.6) * 0.012;
    rig.head.rotation.y = Math.sin(t * 0.55 + rig.phase * 0.1) * 0.3;
    rig.head.rotation.x = (moving ? -Math.abs(Math.sin(ph)) * 0.04 : Math.sin(t * 1.1) * 0.03);
    if (rig.robe) rig.robe.rotation.z = Math.sin(ph) * 0.03;
    if (rig.cue) rig.cue.rotation.y = t * 2;
  } else if (rig.type === 'mech') {
    rig.t += dt;
    if (rig.root) rig.root.position.y = Math.sin(rig.t * 12) * 0.01;
  } else if (rig.type === 'drone') {
    rig.t += dt;
    if (rig.root) {
      rig.root.rotation.y = Math.sin(rig.t * 0.6) * 0.2;
      rig.root.children.forEach(c => { if (c.userData && c.userData.rotor) c.rotation.y += dt * 40; });
    }
  }
}

/* ---------- 简易投影圆环（事件标记） ---------- */
function makeMarker(color, r) {
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 24),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  grp.add(ring);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 1.5, 6),
    new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.35, depthWrite: false }));
  pillar.position.y = 0.75;
  grp.add(pillar);
  const glow = new THREE.Mesh(gSphere(), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, depthWrite: false }));
  glow.scale.setScalar(0.2);
  glow.position.y = 1.5;
  grp.add(glow);
  grp.userData.ring = ring;
  grp.userData.glow = glow;
  return grp;
}
