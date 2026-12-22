'use strict';
/* =========================================================================
   陋巷纪年 · game/migrate —— 迁徙、纪元推进、开局与教学提示
   ========================================================================= */
function eraWitnessCount() {
  const evs = ERAS[eraIdx].events;
  let n = 0;
  for (const ev of evs) if (witnessed.indexOf(ev.id) >= 0) n++;
  return n;
}
function tryMigrate() {
  if (state !== 'play' || !player.alive) return;
  const e = ERAS[eraIdx];
  if (eraIdx >= ERAS.length - 1) { tryFinale(); return; }
  const wit = eraWitnessCount();
  if (wit < e.goals.witness) { toast('还需用鼠目观察 ' + (e.goals.witness - wit) + ' 段史事（靠近金色「史」按 Q）', 'warn'); return; }
  if (!nest.alive) { toast('必须先筑巢，迁徙即断代', 'warn'); return; }
  if (nest.level < e.goals.level) { toast('巢穴需升到 ' + e.goals.level + ' 级（按 B 扩建）', 'warn'); return; }
  if (nest.store < e.migCost) { toast('存粮不足：' + Math.floor(nest.store) + ' / ' + e.migCost, 'warn'); return; }
  if (nest.pups.length < e.goals.pups) { toast('必须先繁育幼崽，否则迁徙即断代', 'warn'); return; }
  startChannel('migrate', 2.6, 0, 0);
  toast('举族迁徙……', 'good');
}
function tryFinale() {
  if (!nest.alive) { toast('这里还需要一个巢', 'warn'); return; }
  if (eraWitnessCount() < 3) { toast('还需看见 ' + (3 - eraWitnessCount()) + ' 件想不明白的事', 'warn'); return; }
  if (popCount() < 2) { toast('同窝至少 2 只（繁殖幼崽）', 'warn'); return; }
  state = 'interlude';
  UI.showInterlude(ERAS[eraIdx], null, function () { gameOver(true); });
}
function doMigrateNext() {
  if (player.hp >= 99) unlock('spotless');
  if (ERAS[eraIdx].id === 'sparrows1958') unlock('survivor1958');
  // 搭船/搭车：1347 的商船、1910 的火车——鼠从来不是自己走到下一个纪元的
  if (ERAS[eraIdx].id === 'plague1347' || ERAS[eraIdx].id === 'manchuria1910') unlock('stowaway');
  const oldEra = ERAS[eraIdx];
  const carried = {
    level: Math.min(nest.level, 2),
    store: Math.min(nest.store, 10 + nest.level * 3),
    pups: nest.pups.slice(0, 4).map(function (p) { return { genes: p.genes, age: p.age }; })
  };
  state = 'interlude';
  UI.showInterlude(oldEra, function () { startEra(eraIdx + 1, false, carried); });
}
function nextEra() { /* 兼容旧接口 */ }

/* =========================================================================
   开局 / 结束
   ========================================================================= */
function resetRun() {
  runId++;
  try { clearEntities(); } catch (e) { }
  mutations = []; hoard = []; achievements = {}; gens = []; chronL = []; feedL = [];
  witnessed = []; memories = 0; memBank = 0; totalWitnessed = 0; pupsBorn = 0; deaths = 0;
  combo = 0; comboT = 0; maxCombo = 0; pendingMutation = false; mutationQueue = 0;
  flags = { sealedLoot: false, nineUsed: false, retreat: false };
  impact = { grain: 0, plague: 0, water: 0, holes: 0, collapse: 0 };
  impactFlags = {}; echoL = [];
  cats = []; humans = []; mechs = []; sonics = []; temps = []; warnings = []; activeEvents = [];
  hoardPickups.length = 0;
  player = null; partner = null;
  worldTime = 0; day = 0; isNight = false;
  paused = false;
  UI.showPause(false);
  if (typeof UI.hideInherit === 'function') UI.hideInherit();
  const go = document.getElementById('gameover'); if (go) go.classList.add('hidden');
  const il = document.getElementById('interlude'); if (il) il.classList.add('hidden');
  const mu = document.getElementById('mut'); if (mu) mu.style.display = 'none';
  const cx = document.getElementById('codex'); if (cx) cx.style.display = 'none';
}
function startGame(startEraIdx) {
  UI.hideTitle();
  AudioSys.ensure();
  resetRun();
  startEra(startEraIdx || 0, true, null);
}
function startEra(i, fresh, carried) {
  // 换纪元时，该纪元的「不知道的事」重新可触发
  if (typeof UNSEEN !== 'undefined') {
    for (const k in UNSEEN) for (const u of UNSEEN[k]) u.done = false;
  }
  // 草木的连带记录按纪元清空
  if (typeof floraL !== 'undefined') floraL = [];
  const prevGenes = player ? Object.assign({}, player.genes) : null;
  const prevGen = player ? player.gen : 1;
  const prevHp = player ? player.hp : 100;
  eraIdx = clamp(i, 0, ERAS.length - 1);
  buildEraWorld();
  if (typeof initEraRule === 'function') initEraRule();
  const e = ERAS[eraIdx];
  const genes = prevGenes || randomGenes();
  const gen = fresh ? 1 : prevGen;
  if (carried) {
    nest = { alive: true, tx: Math.floor(spawnPos.x), ty: Math.floor(spawnPos.z), level: carried.level || 1, store: carried.store || 0, preg: false, pregT: 0, pregCd: 8, pups: [], starveT: 0 };
    setT(nest.tx, nest.ty, T.NEST);
    for (const cp of carried.pups) spawnPup(cp.genes, cp.age || 0);
    rebuildWorldNow();
    if (hasMut('bond') && !partner && nest.pups.length) makePartner(nest.pups[nest.pups.length - 1]);
  }
  makePlayer(gen, genes, spawnPos.x, spawnPos.z);
  player.hp = fresh ? 100 : Math.max(62, prevHp);
  player.hunger = 88; player.thirst = 88; player.stam = 100; player.dis = 0;
  player.scent = 8;
  player.rot = rand(0, 6.28); player.face = player.rot;
  spawnEntities();
  // 有了 player 才能决定"那个人"站在哪里
  if (typeof initCompanion === 'function') initCompanion();
  if (typeof initHighborn === 'function') initHighborn();
  if (typeof initCollect === 'function') initCollect();
  state = 'play';
  if (typeof saveGame === 'function') { try { saveGame(); } catch (e) { /* ignore */ } }
  const bannerSub = e.sub + ' ｜ ' + e.intro;
  showBanner('一章 · ' + e.name, bannerSub, 4600);
  chron('一章 · ' + e.name + '（' + e.sub + '）');
  feedLine('【' + currentYear() + '年】' + e.intro, false);
  sfx('era');
  UI.updateHUD();
  UI.updateEraChips();
  applyAtmosphere(e);
  setGroundTexture(e.ground);
  UI.drawMiniBase();
  if (fresh) startTutorial();
}
function startTutorial() {
  const my = runId;
  const tip = function (ms, msg, cls) {
    setTimeout(function () { if (runId === my && state === 'play') toast(msg, cls); }, ms);
  };
  tip(2600, '先找吃的：靠近金色粮堆按 E 衔起，按 F 吃掉', 'good');
  tip(9000, '在深褐色泥地上按 B 筑巢 —— 巢能疗伤、储粮、育崽', 'good');
  tip(16000, '金色「史」亮起时靠近按 Q —— 那是正在发生的人类历史', 'hist');
}
