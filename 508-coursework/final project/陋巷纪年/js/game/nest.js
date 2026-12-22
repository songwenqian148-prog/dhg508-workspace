'use strict';
/* =========================================================================
   陋巷纪年 · game/nest —— 巢穴、幼崽、伙伴鼠
   ========================================================================= */
function updateNest(dt) {
  if (!nest.alive) return;
  const nx = nest.tx + 0.5, nz = nest.ty + 0.5;
  const cap = nestCap();
  // 自动存粮
  if (player.alive && player.carrying > 0 && dist2(player.x, player.z, nx, nz) < 1.5) {
    const add = Math.min(player.carrying, cap - nest.store);
    if (add > 0) {
      nest.store += add;
      player.carrying -= add;
      if (player.baitCarried > 0) player.baitCarried = Math.max(0, player.baitCarried - add);
      UI.floatText('存入 +' + add, nx, nz, 'good');
      sfx('forage');
    }
  }
  nest.store = Math.max(0, nest.store - 0.006 * nest.pups.length * dt);
  if (nest.store <= 0 && nest.pups.length > 0) {
    nest.starveT += dt;
    if (nest.starveT > 22) { nest.starveT = 0; killPup(nest.pups[0], '在巢中饿死'); }
  } else nest.starveT = 0;
  nest.pregCd -= dt;
  const maxPups = 4 + nest.level;
  if (!nest.preg && nest.store >= 4 && nest.pups.length < maxPups && nest.pregCd <= 0 && player.alive && dist2(player.x, player.z, nx, nz) < 2.6) {
    nest.preg = true;
    nest.pregT = 15;
    toast('母鼠受孕 —— 巢中孕育新生命', 'good');
  }
  if (nest.preg) {
    nest.pregT -= dt;
    if (nest.pregT <= 0) {
      nest.preg = false;
      nest.pregCd = 24;
      const n = 1 + (getStat && 0) + (eraIdx >= 3 ? 1 : 0) + getStat('litter') + ri(0, 1);
      for (let k = 0; k < n; k++) spawnPup(player.genes, 0);
      nest.store = Math.max(0, nest.store - 3);
      chron('巢中诞生幼崽 ×' + n + ' —— 第' + (player.gen + 1) + '代血脉');
      toast('幼崽诞生 ×' + n + '！', 'good');
      sfx('birth');
      burst(nx, GROUND_Y + 0.2, nz, '#e8b0b8', 10, 1, 1.6);
      checkAchievements();
    }
  }
  // 休息回血
  const resting = player.alive && dist2(player.x, player.z, nx, nz) < 1.3 && !chan;
  if (resting && nest.store > 0) {
    nest.store = Math.max(0, nest.store - 0.02 * dt);
    player.hp = Math.min(100, player.hp + 2.2 * dt);
    player.dis = Math.max(0, player.dis - 2.4 * (1 + getGene('diseaseRes')) * dt);
    player.scent = Math.max(0, player.scent - 3 * dt);
    player.stam = Math.min(100, player.stam + 3 * dt);
  }
  // 巢穴标记
  if (nest.marker) {
    nest.marker.rotation.y += dt * 0.6;
    nest.marker.children[0].material.opacity = 0.3 + 0.12 * Math.sin(performance.now() * 0.003);
  }
}
function spawnPup(genes, age) {
  const skin = hasMut('albino') ? 'white' : RAT_COLORS[(Math.random() * 4) | 0];
  const rig = buildRat(skin, 0.17, {});
  scene.add(rig.g);
  const off = { x: rand(-0.8, 0.8), z: rand(-0.8, 0.8) };
  nest.pups.push({
    age: age || 0, genes: mutateGenes(genes), x: nest.tx + 0.5 + off.x, z: nest.ty + 0.5 + off.z,
    off: off, rot: 0, face: 0, rig: rig, adult: false, radius: 0.1
  });
  pupsBorn++;
}
function killPup(pup, cause) {
  const i = nest.pups.indexOf(pup);
  if (i < 0) return;
  if (partner && partner.pup === pup) partner = null;
  scene.remove(pup.rig.g);
  nest.pups.splice(i, 1);
  deaths++;
  chron('一只幼崽' + cause);
  toast('幼崽' + cause, 'warn');
  sfx('hurt');
}
function destroyNest(cause) {
  if (!nest.alive) return;
  nest.alive = false;
  while (nest.pups.length) killPup(nest.pups[0], '与巢穴一同' + cause);
  setT(nest.tx, nest.ty, T.DIRT);
  toast('巢穴被毁！' + cause, 'warn');
  chron('巢穴被毁 —— ' + cause);
  worldDirty = true;
}
function updatePups(dt) {
  for (const p of nest.pups) {
    p.age += dt;
    if (!p.adult && p.age > 42) {
      p.adult = true;
      p.rig.g.scale.setScalar(0.32);
      chron('第' + (player.gen + 1) + '代幼崽长大了');
      toast('一只幼崽长大了，开始自己觅食', 'good');
      if (hasMut('bond') && !partner) makePartner(p);
    }
    const wobble = Math.sin(performance.now() * 0.0012 + p.off.x * 7) * 0.34;
    const tx = nest.tx + 0.5 + p.off.x + wobble;
    const tz = nest.ty + 0.5 + p.off.z + Math.cos(performance.now() * 0.001 + p.off.z * 5) * 0.3;
    const dx = tx - p.x, dz = tz - p.z;
    const l = Math.sqrt(dx * dx + dz * dz);
    if (l > 0.05) { p.x += dx / l * 0.55 * dt; p.z += dz / l * 0.55 * dt; p.face = Math.atan2(dx, dz); }
    const th = heightAtPos(p.x, p.z);
    p.rig.g.position.set(p.x, th, p.z);
    p.rig.g.rotation.y = lerp(p.rig.g.rotation.y, p.face, 0.15);
    animateCreature(p.rig, dt, l > 0.1, 0.6);
  }
}
function makePartner(pup) {
  const i = nest.pups.indexOf(pup);
  if (i >= 0) { nest.pups.splice(i, 1); scene.remove(pup.rig.g); }
  const rig = buildRat(pup.rig && pup.rig.skin ? pup.rig.skin : 'gray', 0.33, {});
  scene.add(rig.g);
  partner = { x: nest.tx + 1, z: nest.ty + 1, face: 0, rot: 0, rig: rig, mode: 'follow', feedT: 12, pup: pup, radius: 0.1 };
  toast('一只幼崽成了你的终身伙伴', 'good');
  chron('伙伴鼠「小跟班」加入族群');
  sfx('birth');
}
function updatePartner(dt) {
  if (!partner) return;
  const p = partner;
  p.feedT -= dt;
  let tx, tz;
  if (p.mode === 'scout') {
    tx = clamp(player.x + Math.cos(performance.now() * 0.0007) * 5, 2, W - 3);
    tz = clamp(player.z + Math.sin(performance.now() * 0.0009) * 5, 2, H - 3);
  } else {
    const ang = player.rot + Math.PI + 0.5;
    tx = player.x + Math.cos(ang) * 1.0;
    tz = player.z + Math.sin(ang) * 1.0;
  }
  const dx = tx - p.x, dz = tz - p.z;
  const l = Math.sqrt(dx * dx + dz * dz);
  if (l > 0.4) { tryMove(p, dx / l * 3.2, dz / l * 3.2, dt, true); p.face = Math.atan2(dx, dz); }
  const th = heightAtPos(p.x, p.z);
  p.rig.g.position.set(p.x, th, p.z);
  let d = p.face - p.rot;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  p.rot += d * Math.min(1, dt * 8);
  p.rig.g.rotation.y = p.rot;
  animateCreature(p.rig, dt, l > 0.4, 3.2, { carry: p.feedT < 3 });
  if (p.feedT <= 0) {
    p.feedT = 18;
    if (player.carrying < carryMax()) {
      player.carrying++;
      UI.floatText('伙伴送来一口粮', p.x, p.z, 'good');
      toast('小跟班叼来一口粮', 'good');
      sfx('squeak');
    } else if (nest.alive) {
      nest.store = Math.min(nestCap(), nest.store + 1);
      UI.floatText('伙伴往巢里存了粮', p.x, p.z, 'good');
    }
  }
  // 示警
  for (const c of cats) {
    if (c.state === 'chase' && dist2(c.x, c.z, p.x, p.z) < 4 && p.warnCd === undefined || (c.state === 'chase' && dist2(c.x, c.z, p.x, p.z) < 4 && performance.now() - (p.warnCd || 0) > 6000)) {
      p.warnCd = performance.now();
      toast('小跟班尖叫示警！', 'warn');
      sfx('alert');
      break;
    }
  }
}

/* =========================================================================
   历史事件：触发 / 布景 / 观察
   ========================================================================= */
