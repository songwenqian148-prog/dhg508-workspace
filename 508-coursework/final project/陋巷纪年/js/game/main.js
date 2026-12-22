'use strict';
/* =========================================================================
   陋巷纪年 · game/main —— 启动、调试接口（window.__rat）
   ========================================================================= */
function boot() {
  if (!window.THREE) { setTimeout(boot, 120); return; }
  initThree();
  initParticles();
  sceneReady = true;
  UI.init();
  bindInput();
  bindUI();
  // 先在标题后面搭一个纪元一的世界做背景
  eraIdx = 0;
  buildEraWorld();
  makePlayer(1, randomGenes(), spawnPos.x, spawnPos.z);
  spawnEntities();
  state = 'title';
  applyAtmosphere(ERAS[0]);
  setGroundTexture(ERAS[0].ground);
  UI.updateEraChips();
  let qe = 0, auto = false, still = 0, camMode = null;
  try {
    const q = new URLSearchParams(window.location.search);
    const v = parseInt(q.get('era'));
    if (!isNaN(v)) { qe = clamp(v, 0, 5); auto = true; }
    if (q.get('night') === '1') worldTime = DAY_LEN * 0.66;
    still = parseInt(q.get('still') || '0') || 0;
    camMode = q.get('cam');
  } catch (err) { }
  if (auto) startGame(qe);
  if (camMode === 'overview') { camDist = 26; camPitch = 1.18; }
  if (camMode === 'close') { camDist = 4.2; camPitch = 0.6; }
  if (still > 0 && player) {
    paused = true;
    for (let i = 0; i < still * 60; i++) { try { updateGame(1 / 60); } catch (e) { console.warn(e); break; } }
    paused = false;
    camCur.x = player.x; camCur.z = player.z; camCur.y = player.yv || GROUND_Y;
    updateCamera(0.25);
    if (camMode === 'overview') { camDist = 26; camPitch = 1.18; updateCamera(0.25); }
    renderer.render(scene, camera);
    state = 'play';
  }
  tick();
}
window.__rat = {
  get state() { return state; }, get player() { return player; }, get nest() { return nest; },
  get eraIdx() { return eraIdx; }, get mutations() { return mutations; }, get witnessed() { return witnessed; },
  get hoard() { return hoard; }, get cats() { return cats; }, get humans() { return humans; },
  get activeEvents() { return activeEvents; }, ERAS: ERAS, T: T, map: map,
  get scene() { return scene; }, get wallList() { return wallList; }, get propList() { return propList; },
  get memories() { return memories; }, get gens() { return gens; }, get achievements() { return achievements; },
  get humansKinds() { return HUMAN_KINDS; }, get playerRig() { return player ? player.rig : null; },
  get camera() { return camera; }, get renderer() { return renderer; }, get worldTime() { return worldTime; },
  get keys() { return keys; }, get fires() { return fires; }, startFire: startFire,
  get impact() { return impact; }, get echoL() { return echoL; }, get unseenL() { return unseenL; }, checkImpact: checkImpact, addEcho: addEcho, get impactFlags() { return impactFlags; },
  get materials() { return { ground: matGround, wall: matWall, prop: matProp, roof: matRoof, tree: matTree, cyl: matCyl, water: matWater, glow: matGlow }; },
  press: function (code) { keys[code] = true; }, release: function (code) { keys[code] = false; },
  releaseAll: function () { keys = {}; },
  setTile: function (x, y, t, amt, sealed) { setT(x, y, t); if (amt !== undefined) setAmt(x, y, amt); if (sealed) meta[idx(x, y)] = 1; worldDirty = true; },
  freezeCamAt: function (fx, fz, az, pitch, dist, ty) {
    const ox = Math.sin(az) * Math.cos(pitch) * dist;
    const oy = Math.sin(pitch) * dist;
    const oz = Math.cos(az) * Math.cos(pitch) * dist;
    camFreeze = { x: fx + ox, y: (ty === undefined ? 0.2 : ty) + oy, z: fz + oz, tx: fx, ty: ty === undefined ? 0.9 : ty, tz: fz };
    updateCamera(0.2);
  },
  lookAtFire: function (az, pitch, dist) {
    if (!fires.length) return false;
    const f = fires[0];
    player.x = f.x + 2.4; player.z = f.y + 1.8;
    camAz = az === undefined ? 0.9 : az; camPitch = pitch === undefined ? 0.78 : pitch; camDist = dist === undefined ? 5.4 : dist;
    camCur.x = player.x; camCur.z = player.z; camCur.y = GROUND_Y;
    updateCamera(0.3); return true;
  },
  setNight: function (v) {
    worldTime = DAY_LEN * (v ? 0.75 : 0.25);
    nightMix = v ? 1 : 0; isNight = !!v;
    applyAtmosphere(ERAS[eraIdx]);
  },
  teleportToEvent: function (i) {
    if (!activeEvents.length) return false;
    const ev = activeEvents[Math.min(i || 0, activeEvents.length - 1)];
    player.x = ev.x + 1.2; player.z = ev.z + 0.8;
    camCur.x = player.x; camCur.z = player.z;
    updateCamera(0.3);
    return true;
  },
  giveHoard: function (id) { hoard.push(id); memories++; memBank++; },
  forceEvent: function (i) { triggerHistoryEvent(ERAS[eraIdx].events[i]); },
  get curEra() { return ERAS[eraIdx]; }, ui: UI, hoardPickups: hoardPickups,
  setCam: function (az, pitch, dist) { if (az !== undefined) camAz = az; if (pitch !== undefined) camPitch = pitch; if (dist !== undefined) camDist = dist; },
  renderOnce: function () { if (player) { camCur.x = player.x; camCur.z = player.z; camCur.y = player.yv || GROUND_Y; } updateCamera(0.2); renderer.render(scene, camera); },
  startGame: startGame, startEra: startEra, tryMigrate: tryMigrate, triggerHistoryEvent: triggerHistoryEvent,
  observeEvent: observeEvent, nearestEvent: nearestEvent, offerMutation: offerMutation,
  doBuild: doBuild, doEat: doEat, pickupHoard: pickupHoard, makePlayer: makePlayer,
  spawnPup: spawnPup, die: die, doInherit: doInherit, gameOver: gameOver, eraWitnessCount: eraWitnessCount,
  FX: FX, updateGame: updateGame, hop: function (n) { for (let i = 0; i < (n || 1); i++) updateGame(0.016); }
};
boot();
