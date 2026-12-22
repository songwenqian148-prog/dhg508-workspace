'use strict';
/* =========================================================================
   陋巷纪年 · game/companion —— 一个认得你的人

   每段纪年有一个住在最底层的人：乞丐、收尸人、更夫、淘粪工、拾荒者、露宿者。
   他们和鼠共享同一层空间，于是可能真的"认得"某一只鼠。

   信任（0–100）来自三件事：把嘴里的粮给他、安静地待在他旁边、别偷他碗里的东西。
   信任到 20 / 45 / 70 会解锁他的话和三种行为：留粮、赶猫、给东西。
   ========================================================================= */
let companion = null;
let companionHistory = [];
let companionSitT = 0;
let companionBowlT = 0;

function companionDef() {
  return typeof OUTCASTS !== 'undefined' ? OUTCASTS[ERAS[eraIdx].id] : null;
}

function initCompanion() {
  const def = companionDef();
  companion = null;
  companionSitT = 0;
  companionBowlT = 0;
  if (!def) return;

  // 找一个离玩家不远、能站人的地方
  let sx = 0, sz = 0, found = false;
  for (let t = 0; t < 60 && !found; t++) {
    const ang = Math.random() * Math.PI * 2;
    const r = 5 + Math.random() * 5;
    const x = Math.round(clamp(player.x + Math.cos(ang) * r, 2, W - 3));
    const z = Math.round(clamp(player.z + Math.sin(ang) * r, 2, H - 3));
    if (typeof walkableFor === 'function' && walkableFor(x + 0.5, z + 0.5, false)) { sx = x; sz = z; found = true; }
  }
  if (!found) return;

  const realHead = typeof location !== 'undefined' && /[?&]realhead=1/.test(location.search || '');
  const rig = buildHuman(def.kind || 'stampede', 1, {}, { skipHead: realHead });
  if (realHead && typeof attachRealHead === 'function') attachRealHead(rig, rig.cfg);
  scene.add(rig.g);
  rig.g.position.set(sx + 0.5, GROUND_Y, sz + 0.5);
  rig.g.rotation.y = Math.random() * Math.PI * 2;
  companion = {
    id: ERAS[eraIdx].id, name: def.name, role: def.role, lines: def.lines.slice(),
    x: sx, z: sz, trust: 0, rig: rig, t: 0, line: 0, giftGiven: false, scraps: 0,
    quest: def.quest ? { stage: 'offer', progress: 0, base: 0, def: def.quest } : null,
    idle: def.idle || null, marker: null
  };
  // 他脚边放一只碗
  if (getT(sx + 1, sz) === T.GROUND) {
    setT(sx + 1, sz, T.FOOD);
    if (typeof tileAmt !== 'undefined') tileAmt[idx(sx + 1, sz)] = 2;
    companion.bowlX = sx + 1; companion.bowlZ = sz;
  } else {
    companion.bowlX = sx; companion.bowlZ = sz;
  }
  worldDirty = true;
  toast('巷子那头坐着一个人：' + def.role + '「' + def.name + '」', 'good');
  chron('遇见' + def.role + ' ' + def.name);
}

function companionDist() {
  if (!companion) return 1e9;
  return Math.hypot(player.x - (companion.x + 0.5), player.z - (companion.z + 0.5));
}

/* 把嘴里的粮给他 */
function giveCompanionFood() {
  if (!companion || player.carrying <= 0) return false;
  player.carrying--;
  companion.trust = Math.min(100, companion.trust + 14);
  if (companion.quest && companion.quest.stage === 'active' && companion.quest.def.type === 'deliver') {
    companion.quest.progress++;
    toast(companion.name + ' 收下了（' + companion.quest.progress + '/' + companion.quest.def.need + '）', 'good');
    if (companion.quest.progress >= companion.quest.def.need) completeCompanionQuest();
  } else {
    toast(companion.name + ' 接过你嘴里的粮，看了你一眼。', 'good');
  }
  sfx('birth');
  checkCompanion();
  return true;
}

function checkCompanion() {
  if (!companion) return;
  const t = companion.trust;
  const stage = t >= 70 ? 3 : t >= 45 ? 2 : t >= 20 ? 1 : 0;
  if (stage > companion.line) {
    companion.line = stage;
    const line = companion.lines[Math.min(stage, companion.lines.length - 1)];
    if (line) {
      toast(companion.name + '：' + line, 'good');
      chron(companion.name + ' 对你说了句话');
    }
  }
  if (t >= 70) unlock('knownRat');
  if (t >= 90 && !companion.giftGiven) {
    companion.giftGiven = true;
    unlock('companionGift');
    toast(companion.name + ' 从怀里摸出个东西，放在你面前。', 'good');
  }
}

/* 猫靠近就把它轰走（信任 ≥ 45） */
function companionShoo(dt) {
  if (!companion || companion.trust < 45) return;
  for (const c of cats) {
    if (!c.rig || !c.rig.g) continue;
    if (Math.hypot(c.x - (companion.x + 0.5), c.z - (companion.z + 0.5)) > 4.2) continue;
    c.state = 'patrol';
    c.cue = 0;
    c.chaseT = 0;
    c.giveUp = 0;
    c.wx = c.x + (c.x < companion.x ? -3 : 3);
    c.wz = c.z + (c.z < companion.z ? -3 : 3);
  }
}

function updateCompanion(dt) {
  if (!companion || !player || !player.alive) return;
  companion.t += dt;
  // 静止待着，抬头看鼠
  const d = companionDist();
  const rig = companion.rig;
  if (rig) {
    const want = d < 3.5 ? Math.atan2(player.x - (companion.x + 0.5), player.z - (companion.z + 0.5)) : rig.g.rotation.y;
    rig.g.rotation.y += (want - rig.g.rotation.y) * Math.min(1, dt * 2);
    animateCreature(rig, dt, false, 0);
    animateNpcIdle(rig, companion.idle, companion.t);
  }
  updateCompanionQuest(dt);
  updateCompanionMarker();
  // 靠近时慢慢涨信任；离得太远会掉
  if (d < 1.6) {
    companionSitT += dt;
    if (companionSitT > 5) {
      companionSitT = 0;
      companion.trust = Math.min(100, companion.trust + 3);
      checkCompanion();
    }
  } else if (d > 9) {
    companion.trust = Math.max(0, companion.trust - 0.5 * dt);
  }
  // 信任 ≥ 45：每隔一阵在碗里留一点吃的
  if (companion.trust >= 45) {
    companionBowlT -= dt;
    if (companionBowlT <= 0) {
      companionBowlT = 22;
      const bx = companion.bowlX, bz = companion.bowlZ;
      if (getT(bx, bz) === T.GROUND || getT(bx, bz) === T.EMPTY) {
        setT(bx, bz, T.FOOD);
        if (typeof tileAmt !== 'undefined') tileAmt[idx(bx, bz)] = 2;
        worldDirty = true;
        companion.scraps++;
        toast(companion.name + ' 把碗往你这边推了推。', 'good');
      }
    }
  }
  companionShoo(dt);
}

/* 史册用：这个人现在和你是什么关系 */
function companionState() {
  if (!companion) return null;
  return {
    name: companion.name, role: companion.role, trust: Math.round(companion.trust),
    stage: companion.line, lines: companion.lines, scraps: companion.scraps,
    gift: companion.giftGiven,
    quest: companion.quest ? {
      stage: companion.quest.stage, title: companion.quest.def.title,
      progress: Math.floor(companion.quest.progress), need: companion.quest.def.need
    } : null
  };
}

/* =========================================================================
   支线：他托付的事
   ========================================================================= */
function companionMarker() {
  if (!companion) return null;
  if (!companion.marker) {
    const el = document.createElement('div');
    el.className = 'npcMarker';
    el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);font:bold 15px/1 "Songti SC",serif;' +
      'color:#f0d488;text-shadow:0 0 6px rgba(0,0,0,.9);pointer-events:none;z-index:7;display:none';
    document.body.appendChild(el);
    companion.marker = el;
  }
  return companion.marker;
}

function updateCompanionMarker() {
  const el = companionMarker();
  if (!el || !companion || !camera) return;
  const q = companion.quest;
  let txt = '';
  if (q && q.stage === 'offer') txt = '！';
  else if (q && q.stage === 'active') txt = q.def.type === 'stay'
    ? '？' + Math.floor(q.progress) + '/' + q.def.need
    : '？' + Math.floor(q.progress) + '/' + q.def.need;
  else if (q && q.stage === 'done' && (performance.now() - q.doneAt) < 4000) txt = '✓';
  if (!txt) { el.style.display = 'none'; return; }
  const v = new THREE.Vector3(companion.x + 0.5, GROUND_Y + 1.95, companion.z + 0.5).project(camera);
  if (v.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.textContent = txt;
  el.style.left = ((v.x * 0.5 + 0.5) * window.innerWidth) + 'px';
  el.style.top = ((-v.y * 0.5 + 0.5) * window.innerHeight) + 'px';
}

function acceptCompanionQuest() {
  if (!companion || !companion.quest || companion.quest.stage !== 'offer') return false;
  const q = companion.quest;
  q.stage = 'active';
  q.progress = 0;
  q.base = 0;
  if (q.def.type === 'observe') q.base = eraWitnessCount();
  if (q.def.type === 'items') q.base = hoard.length;
  toast('接下了支线：' + q.def.title, 'good');
  toast(companion.name + '：' + q.def.ask, 'good');
  chron('支线：' + q.def.title);
  if (sfx) sfx('birth');
  return true;
}

let questFlags = {};
let questLog = [];

function applyQuestReward(id) {
  questFlags[id] = true;
  if (id === 'song') {
    // 阿六告诉你哪儿有粮：附近空地补三格粮
    let n = 0;
    for (let i = 0; i < NT && n < 3; i++) {
      if (map[i] !== T.GROUND) continue;
      const x = i % W, y = (i / W) | 0;
      if (Math.hypot(x - companion.x, y - companion.z) > 7) continue;
      setT(x, y, T.FOOD);
      if (typeof tileAmt !== 'undefined') tileAmt[i] = 3;
      n++;
    }
    if (n) { worldDirty = true; toast('阿六朝巷子那头努了努嘴——三处粮。', 'good'); }
  } else if (id === 'plague1347') {
    toast('老聂告诉你哪几户的门不能靠近。', 'good');
  } else if (id === 'ming1640') {
    toast('陈三把更点教给了你：夜里走得轻一点。', 'good');
  } else if (id === 'manchuria1910') {
    toast('王二让出背风的一角：靠着他，冻得慢。', 'good');
  } else if (id === 'sparrows1958') {
    toast('老周教你怎么在洞里屏住气。', 'good');
  } else if (id === 'covid2020') {
    toast('阿海分了半条毯子：怀里的东西不容易坏。', 'good');
  }
}

function completeCompanionQuest() {
  if (!companion || !companion.quest || companion.quest.stage !== 'active') return;
  const q = companion.quest;
  q.stage = 'done';
  q.doneAt = performance.now();
  q.progress = q.def.need;
  companion.trust = Math.min(100, companion.trust + 18);
  applyQuestReward(companion.id);
  questLog.push({ id: companion.id, name: companion.name, title: q.def.title, year: currentYear() });
  toast(companion.name + '：' + q.def.done, 'good');
  toast('支线完成：' + q.def.title + '　' + q.def.reward, 'good');
  chron('支线完成：' + q.def.title);
  unlock('questDone');
  checkCompanion();
}

function updateCompanionQuest(dt) {
  if (!companion || !companion.quest || companion.quest.stage !== 'active') return;
  const q = companion.quest;
  if (q.def.type === 'observe') q.progress = Math.max(0, eraWitnessCount() - q.base);
  else if (q.def.type === 'stay') { if (companionDist() < 2.2) q.progress += dt; }
  else if (q.def.type === 'hide') { if (typeof sweepHidden !== 'undefined' && sweepHidden) q.progress = 1; }
  else if (q.def.type === 'items') q.progress = Math.max(0, hoard.length - q.base);
  if (q.progress >= q.def.need) completeCompanionQuest();
}

/* =========================================================================
   待机动作：一个人的身份要看得出来
   ========================================================================= */
function animateNpcIdle(rig, idle, t) {
  if (!rig || !rig.arms || rig.arms.length < 2) return;
  const A = rig.arms[0], B = rig.arms[1];
  const sway = Math.sin(t * 1.6);
  switch (idle) {
    case 'beg':
      A.sh.rotation.x = -0.9 + Math.sin(t * 1.3) * 0.12;   // 抬碗
      rig.head.rotation.y = Math.sin(t * 0.9) * 0.35;
      rig.torso.rotation.x = 0.06 + Math.sin(t * 1.1) * 0.02;
      break;
    case 'coroner':
      A.sh.rotation.x = -0.5 + sway * 0.25;
      B.sh.rotation.x = -0.5 - sway * 0.25;
      rig.torso.rotation.x = 0.18 + sway * 0.03;
      break;
    case 'watchman':
      B.sh.rotation.x = -1.5 + Math.sin(t * 4.2) * 0.35;    // 敲更
      B.elbow.rotation.x = -0.9 + Math.sin(t * 4.2) * 0.25;
      A.sh.rotation.x = -0.35 + sway * 0.06;
      rig.head.rotation.y = Math.sin(t * 0.5) * 0.3;
      break;
    case 'nightsoil':
      rig.torso.rotation.z = sway * 0.05;                    // 扁担晃
      rig.torso.rotation.x = 0.05;
      A.sh.rotation.x = -0.15;
      B.sh.rotation.x = -0.15;
      break;
    case 'scavenger':
      rig.torso.rotation.x = 0.32 + Math.max(0, Math.sin(t * 0.8)) * 0.28;
      A.sh.rotation.x = -0.6 - Math.max(0, Math.sin(t * 0.8)) * 0.3;
      break;
    case 'sleeper':
      rig.head.rotation.x = 0.35 + Math.sin(t * 0.6) * 0.08; // 低头打盹
      rig.torso.rotation.x = 0.1;
      break;
    case 'ledger':
      A.sh.rotation.x = -0.7 + Math.sin(t * 2.4) * 0.05;
      B.sh.rotation.x = -0.7 - Math.sin(t * 2.4) * 0.05;
      A.elbow.rotation.x = -0.6 + Math.sin(t * 2.4) * 0.1;
      rig.head.rotation.x = 0.22;
      break;
    case 'spray':
      A.sh.rotation.x = -0.6 + Math.sin(t * 1.4) * 0.4;
      rig.head.rotation.y = Math.sin(t * 1.4) * 0.4;
      break;
    case 'wave':
      A.sh.rotation.x = -2.2 + Math.sin(t * 3.2) * 0.3;      // 挥手
      rig.head.rotation.y = Math.sin(t * 0.8) * 0.25;
      break;
    case 'phone':
      B.sh.rotation.x = -1.1;
      B.elbow.rotation.x = -1.0;
      rig.head.rotation.x = 0.28 + Math.sin(t * 1.2) * 0.03;
      break;
    default:
      break;
  }
}

/* =========================================================================
   高处的人：粮商、检疫官、医官、防疫官、街道干部、社区医生
   鼠没法跟他们做朋友，只能远远看着。看久了，会看见他们怎么想鼠。
   ========================================================================= */
let highborn = null;
let highbornInsight = 0;
let hsAlert = 0;
let hsDetectMul = 1;

function initHighborn() {
  highborn = null;
  highbornInsight = 0;
  hsAlert = 0;
  hsDetectMul = 1;
  const def = (typeof HIGHBORN !== 'undefined') ? HIGHBORN[ERAS[eraIdx].id] : null;
  if (!def) return;
  let sx = 0, sz = 0, found = false;
  for (let t = 0; t < 80 && !found; t++) {
    const ang = Math.random() * Math.PI * 2;
    const r = 9 + Math.random() * 6;
    const x = Math.round(clamp(player.x + Math.cos(ang) * r, 2, W - 3));
    const z = Math.round(clamp(player.z + Math.sin(ang) * r, 2, H - 3));
    if (typeof walkableFor === 'function' && walkableFor(x + 0.5, z + 0.5, false)) { sx = x; sz = z; found = true; }
  }
  if (!found) return;
  const realHead = typeof location !== 'undefined' && /[?&]realhead=1/.test(location.search || '');
  const rig = buildHuman(def.kind || 'civil', 1, {}, { skipHead: realHead });
  if (realHead && typeof attachRealHead === 'function') attachRealHead(rig, rig.cfg);
  scene.add(rig.g);
  rig.g.position.set(sx + 0.5, GROUND_Y, sz + 0.5);
  rig.g.rotation.y = Math.random() * Math.PI * 2;
  highborn = { id: ERAS[eraIdx].id, role: def.role, title: def.title, lines: def.lines.slice(),
    x: sx, z: sz, rig: rig, stage: 0, t: 0, idle: def.idle || null };
  chron('看见' + def.role + '（' + def.title + '）');
}

function highbornDist() {
  if (!highborn) return 1e9;
  return Math.hypot(player.x - (highborn.x + 0.5), player.z - (highborn.z + 0.5));
}

function checkHighborn() {
  if (!highborn) return;
  const stage = highbornInsight >= 9 ? 3 : highbornInsight >= 5 ? 2 : highbornInsight >= 2 ? 1 : 0;
  if (stage > highborn.stage) {
    highborn.stage = stage;
    const line = highborn.lines[Math.min(stage - 1, highborn.lines.length - 1)];
    if (line) {
      toast('你看清了一点：' + line, 'good');
      chron('高处的人：' + line);
    }
    if (stage >= 3) unlock('sawPower');
  }
}

function highbornMarker() {
  if (!highborn) return null;
  if (!highborn.marker) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);font:bold 13px/1 "Songti SC",serif;' +
      'color:#cfd8c0;text-shadow:0 0 6px rgba(0,0,0,.9);pointer-events:none;z-index:7;display:none';
    document.body.appendChild(el);
    highborn.marker = el;
  }
  return highborn.marker;
}

function updateHighbornMarker() {
  const el = highbornMarker();
  if (!el || !highborn || !camera) return;
  const v = new THREE.Vector3(highborn.x + 0.5, GROUND_Y + 2.1, highborn.z + 0.5).project(camera);
  if (v.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.textContent = highborn.stage >= 3 ? '✓' : '？' + Math.round(highbornInsight) + '/9';
  el.style.color = highborn.stage >= 3 ? '#e8d9a0' : '#cfd8c0';
  el.style.left = ((v.x * 0.5 + 0.5) * window.innerWidth) + 'px';
  el.style.top = ((-v.y * 0.5 + 0.5) * window.innerHeight) + 'px';
}

function updateHighborn(dt) {
  if (!highborn || !player || !player.alive) return;
  highborn.t += dt;
  updateHighbornMarker();
  const d = highbornDist();
  const rig = highborn.rig;
  if (rig) {
    if (d < 6) {
      const want = Math.atan2(player.x - (highborn.x + 0.5), player.z - (highborn.z + 0.5));
      rig.g.rotation.y += (want - rig.g.rotation.y) * Math.min(1, dt * 1.6);
    }
    animateCreature(rig, dt, false, 0);
    animateNpcIdle(rig, highborn.idle, highborn.t);
  }
  // 太近：他会注意到，并叫人来
  if (hsAlert > 0) {
    hsAlert -= dt;
    if (hsAlert <= 0) { hsDetectMul = 1; toast('那个人的视线移开了。', 'good'); }
    return;
  }
  if (d < 2.4) {
    hsAlert = 7;
    hsDetectMul = 1.9;
    toast(highborn.role + ' 皱了皱眉，朝这边看过来——他叫人来了。', 'warn');
    chron(highborn.role + ' 注意到了鼠');
    return;
  }
  // 2.4–7 格：远远看着，积累"见识"
  if (d <= 7) {
    highbornInsight += dt * 0.8;
    checkHighborn();
  }
}

/* 史册用 */
function highbornState() {
  if (!highborn) return null;
  return {
    role: highborn.role, title: highborn.title, insight: Math.round(highbornInsight),
    stage: highborn.stage, lines: highborn.lines
  };
}
