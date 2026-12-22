'use strict';
/* =========================================================================
   陋巷纪年 · game/history —— 历史事件调度、观察、瘟疫推进
   ========================================================================= */
function findEventSpot(minR, maxR) {
  for (let k = 0; k < 100; k++) {
    const ang = rand(0, Math.PI * 2), r = rand(minR, maxR);
    const x = clamp(Math.round(player.x + Math.cos(ang) * r), 3, W - 4);
    const z = clamp(Math.round(player.z + Math.sin(ang) * r), 3, H - 4);
    if (walkableFor(x + 0.5, z + 0.5, true) && !inAnyHouse(x, z)) return { x: x + 0.5, z: z + 0.5, tx: x, ty: z };
  }
  return { x: player.x, z: player.z, tx: Math.floor(player.x), ty: Math.floor(player.z) };
}
function triggerHistoryEvent(def) {
  const spot = findEventSpot(4, 9);
  const marker = makeMarker(0xffd27a, 1);
  marker.position.set(spot.x, GROUND_Y + 0.05, spot.z);
  scene.add(marker);
  const ev = { def: def, x: spot.x, z: spot.z, tx: spot.tx, ty: spot.ty, t: 0, dur: def.dur, witnessed: false, marker: marker };
  activeEvents.push(ev);
  if (FX[def.fx]) { try { FX[def.fx](spot, def); } catch (e) { console.warn(e); } }
  if (typeof eventFloraEffect === 'function') { try { eventFloraEffect(def); } catch (e) { console.warn(e); } }
  feedLine(def.line, false);
  toast('史 · ' + (def.ratName || def.title) + '　靠近后按 Q 以鼠目观之', 'hist');
  chron('【史】' + def.title);
  sfx('alert');
  UI.updateHUD();
}
function updateHistory(dt) {
  eraTime += dt;
  for (const q of eventQueue) {
    if (!q.done && eraTime >= q.at) { q.done = true; triggerHistoryEvent(q.def); }
  }
  for (let i = activeEvents.length - 1; i >= 0; i--) {
    const ev = activeEvents[i];
    ev.t += dt;
    if (ev.marker) {
      ev.marker.rotation.y += dt * 1.1;
      ev.marker.children[1].scale.y = 1 + Math.sin(ev.t * 3) * 0.08;
      const s = 1 + Math.sin(ev.t * 2.4) * 0.06;
      ev.marker.children[2].scale.setScalar(0.2 * s);
      if (ev.t > ev.dur - 4) {
        const op = clamp((ev.dur - ev.t) / 4, 0, 1);
        ev.marker.children[0].material.opacity = 0.7 * op;
        ev.marker.children[1].material.opacity = 0.35 * op;
        ev.marker.children[2].material.opacity = 0.85 * op;
      }
    }
    if (ev.t >= ev.dur) {
      if (ev.marker) scene.remove(ev.marker);
      activeEvents.splice(i, 1);
      if (!ev.witnessed && witnessed.indexOf(ev.def.id) < 0) {
        retryQueue.push({ def: ev.def, at: eraTime + rand(18, 26), tries: (ev.def._tries || 1) });
        ev.def._tries = (ev.def._tries || 1) + 1;
      }
    }
  }
  for (let i = retryQueue.length - 1; i >= 0; i--) {
    if (eraTime >= retryQueue[i].at) {
      const r = retryQueue.splice(i, 1)[0];
      if (witnessed.indexOf(r.def.id) < 0 && r.tries <= 3) triggerHistoryEvent(r.def);
    }
  }
  if (ERAS[eraIdx].id === 'plague1347' || ERAS[eraIdx].id === 'ming1640' || ERAS[eraIdx].id === 'manchuria1910') {
    plague = Math.min(100, plague + 0.045 * dt);
    plagueCheck();
  }
}
function plagueCheck() {
  const st = [30, 60, 90];
  while (plagueStage < 3 && plague >= st[plagueStage]) {
    plagueStage++;
    chron('城中大疫，死者逾' + ['百', '千', '万'][plagueStage - 1]);
    toast('瘟疫在人类的城里蔓延……', 'warn');
    for (let k = 0; k < 4; k++) {
      const p = randWalkable(function (x, y) { return getT(x, y) === T.GROUND && !inAnyHouse(x, y); });
      if (p) { setT(p.x, p.y, T.CORPSE); setAmt(p.x, p.y, 2); }
    }
    if (plagueStage >= 2) {
      for (let i = humans.length - 1; i >= 0 && i > 2; i--) {
        if (Math.random() < 0.5) { scene.remove(humans[i].rig.g); humans.splice(i, 1); }
      }
    }
  }
}
function nearestEvent() {
  let best = null, bd = 6.5;
  for (const ev of activeEvents) {
    if (ev.witnessed) continue;
    const d = dist2(player.x, player.z, ev.x, ev.z);
    if (d < bd) { bd = d; best = ev; }
  }
  return best;
}
function tryObserve() {
  if (state !== 'play' || !player.alive) return;
  const ev = nearestEvent();
  if (!ev) { toast('附近没有正在发生的人类史事 —— 找金色的「史」标记', 'warn'); return; }
  observeEvent(ev);
}
function observeEvent(ev) {
  state = 'observe';
  cancelChannel();
  observeCam = { x: ev.x, y: GROUND_Y, z: ev.z };
  sfx('witness');
  UI.openObserve(ev.def, function () {
    ev.witnessed = true;
    if (ev.marker) { scene.remove(ev.marker); ev.marker = null; }
    witnessed.push(ev.def.id);
    memories++; totalWitnessed++; memBank++;
    player.hp = Math.min(100, player.hp + 16);
    player.stam = Math.min(100, player.stam + 30);
    player.thirst = Math.min(100, player.thirst + 10);
    player.hunger = Math.min(100, player.hunger + 10);
    if (nest.alive) nest.store = Math.min(nestCap(), nest.store + 2);
    chron('【鼠目】' + ev.def.title + ' —— ' + ev.def.when);
    feedLine(ev.def.pov.slice(0, 46) + '……', true);
    toast('记忆 +1　（共 ' + memories + ' 次）', 'hist');
    UI.floatText('记忆 +1', player.x, player.z, 'hist');
    checkAchievements();
    state = 'play';
    observeCam = null;
    checkMutationNeed();
    UI.updateHUD();
  });
}
function checkMutationNeed() {
  if (memBank >= 3) {
    memBank -= 3;
    offerMutation('记忆积累');
  }
}

/* ---------- 事件布景 ---------- */
