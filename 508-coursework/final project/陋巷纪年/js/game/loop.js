'use strict';
/* =========================================================================
   陋巷纪年 · game/loop —— 主循环、相机
   ========================================================================= */
function updateGame(dt) {
  worldTime += dt;
  if (typeof updateLifespan === 'function') updateLifespan(dt);
  const cyc = (worldTime % DAY_LEN) / DAY_LEN;
  const wasNight = isNight;
  isNight = cyc > 0.6;
  if (!wasNight && isNight) { toast('入夜 —— 老鼠的时辰', 'good'); }
  if (wasNight && !isNight) { toast('天亮了，人类与猫都醒了', 'warn'); }
  const nd = Math.floor(worldTime / DAY_LEN);
  if (nd > day) { day = nd; checkAchievements(); }
  nightMix += ((isNight ? 1 : 0) - nightMix) * Math.min(1, dt * 2.2);
  applyDayNight();
  updateGhosts(dt);
  updateHistory(dt);
  if (typeof updateEraRule === 'function') updateEraRule(dt);
  if (typeof updateCompanion === 'function') updateCompanion(dt);
  if (typeof updateHighborn === 'function') updateHighborn(dt);
  updatePlayer(dt);
  updateNest(dt);
  updatePups(dt);
  updatePartner(dt);
  updateHoard(dt);
  for (let i = cats.length - 1; i >= 0; i--) {
    updateCat(cats[i], dt);
    if (cats[i] && cats[i].hp <= 0) {
      scene.remove(cats[i].rig.g);
      cats.splice(i, 1);
      chron('一只野猫死在巷子里');
      burst(player.x, GROUND_Y + 0.3, player.z, '#8a5a3a', 6, 1, 1.2);
    }
  }
  for (let i = humans.length - 1; i >= 0; i--) if (humans[i]) updateHuman(humans[i], dt);
  if (typeof updateReactions === 'function') updateReactions(dt);
  if (typeof updateSpecialNpcs === 'function') updateSpecialNpcs(dt);
  for (let i = mechs.length - 1; i >= 0; i--) updateMech(mechs[i], dt);
  for (const s of sonics) updateSonic(s, dt);
  updateTemps(dt);
  if (droneObj) updateDrone(droneObj, dt);
  updateFires(dt);
  updateWarnings(dt);
  updateAmbient(dt);
  if (worldDirty) {
    rebuildCd -= dt;
    if (rebuildCd <= 0) { rebuildCd = 0.22; rebuildWorldNow(); }
  }
  miniT -= dt;
  if (miniT <= 0) { miniT = 0.22; UI.drawMini(); }
  hudT -= dt;
  if (hudT <= 0) { hudT = 0.1; UI.updateHUD(); }
  computePrompt();
  UI.updateEventTags();
}
function updateCamera(dt) {
  shake = Math.max(0, shake - dt * 1.5);
  if (camFreeze) {
    camera.position.set(camFreeze.x, camFreeze.y, camFreeze.z);
    camera.lookAt(camFreeze.tx, camFreeze.ty, camFreeze.tz);
    camPos.x = camera.position.x; camPos.y = camera.position.y; camPos.z = camera.position.z;
    updateSunlight(camFreeze.tx, camFreeze.tz);
    return;
  }
  let tx, tz, ty, goalDist = camDist, goalPitch = camPitch;
  if (state === 'title') {
    const t = performance.now() * 0.00008;
    camCur.x = lerp(camCur.x, W / 2 + Math.cos(t) * 8, Math.min(1, dt * 1.2));
    camCur.z = lerp(camCur.z, H / 2 + Math.sin(t) * 8, Math.min(1, dt * 1.2));
    camCur.y = 0.2;
    tx = camCur.x; tz = camCur.z; ty = 0.2;
    goalDist = 15; goalPitch = 0.95;
  } else if (state === 'observe' && observeCam) {
    tx = observeCam.x; tz = observeCam.z; ty = GROUND_Y + 0.6;
    camCur.x = lerp(camCur.x, tx, Math.min(1, dt * 3));
    camCur.z = lerp(camCur.z, tz, Math.min(1, dt * 3));
    camCur.y = lerp(camCur.y, ty, Math.min(1, dt * 3));
    goalDist = 5.2; goalPitch = 0.52;
    camAz -= dt * 0.14;
  } else {
    tx = player ? player.x : W / 2;
    tz = player ? player.z : H / 2;
    ty = player ? (player.yv || 0) : 0;
    const k = Math.min(1, dt * 8);
    camCur.x = lerp(camCur.x, tx, k);
    camCur.y = lerp(camCur.y, ty + 0.16, k);
    camCur.z = lerp(camCur.z, tz, k);
    tx = camCur.x; tz = camCur.z; ty = camCur.y;
  }
  camDist = lerp(camDist, goalDist, Math.min(1, dt * 4));
  camPitch = lerp(camPitch, goalPitch, Math.min(1, dt * 4));
  // 第一视角：只在正常游玩时生效，观察/标题仍用电影机位
  if (typeof firstPerson !== 'undefined' && firstPerson && state === 'play') {
    applyFirstPersonCamera(tx, ty, tz, dt);
    return;
  }
  const ox = Math.sin(camAz) * Math.cos(camPitch) * camDist;
  const oy = Math.sin(camPitch) * camDist;
  const oz = Math.cos(camAz) * Math.cos(camPitch) * camDist;
  const sh = shake * 0.35;
  camera.position.set(tx + ox + rand(-sh, sh), ty + oy, tz + oz + rand(-sh, sh));
  camera.lookAt(tx, ty, tz);
  camPos.x = camera.position.x; camPos.y = camera.position.y; camPos.z = camera.position.z;
  updateSunlight(tx, tz);
}
let lastT = 0;
let shadowFrame = 0;
function tick() {
  requestAnimationFrame(tick);
  const now = performance.now();
  let dt = (now - lastT) / 1000;
  lastT = now;
  dt = clamp(dt, 0, 0.05);
  if (state === 'play' && !paused) updateGame(dt);
  updateCamera(dt);
  updateParticles(dt);
  updateFireParticles(dt);
  updateGlowFlicker(now * 0.001);
  if (sceneReady) renderer.render(scene, camera);
  if (renderer && renderer.shadowMap) {
    shadowFrame = (shadowFrame + 1) % 3;
    if (shadowFrame === 0) renderer.shadowMap.needsUpdate = true;
  }
  if (typeof perfFrame === 'function') perfFrame(dt, now);
  if (typeof updateLabels === 'function') updateLabels(dt);
  if (typeof updateNameplates === 'function') updateNameplates(dt);
  if (typeof updateCollect === 'function') updateCollect();
  if (typeof UI.frame === 'function') UI.frame(dt);
}

/* =========================================================================
   输入
   ========================================================================= */
