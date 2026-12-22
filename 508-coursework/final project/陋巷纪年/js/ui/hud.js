'use strict';
/* =========================================================================
   陋巷纪年 · ui/hud —— 状态栏、人类史侧栏、事件浮标
   ========================================================================= */
(function () {
  const els = UI.els;
  const projV = new THREE.Vector3();
  function renderFeed() {
    const list = els.feedList;
    if (!list) return;
    list.innerHTML = '';
    feedL.slice(0, 9).forEach(function (f) {
      const d = document.createElement('div');
      d.className = 'feedItem' + (f.wit ? ' wit' : '') + (f.echo ? ' echo' : '');
      const y = document.createElement('span');
      y.className = 'fy';
      y.textContent = '[' + f.y + ']';
      d.appendChild(y);
      const b = document.createElement('b');
      b.textContent = f.txt;
      d.appendChild(b);
      list.appendChild(d);
    });
    if (els.feedCount) els.feedCount.textContent = '见闻 ' + totalWitnessed + '/24';
  }

  function bar(el, num, v) {
    const c = clamp(v, 0, 100);
    if (el) el.style.width = c + '%';
    if (num) num.textContent = Math.round(c);
  }

  function updateHUD() {
    if (!player) return;
    const e = ERAS[eraIdx];
    els.eraTag.textContent = '一章 · ' + e.name;
    els.eraSub.textContent = e.sub + ' ｜ ' + e.tag;
    if (typeof wintersSeen === 'function') {
    els.yearTag.textContent = '它记得：第 ' + wintersSeen() + ' 个冬天 · ' + ratStage().label;
    var fill = document.getElementById('ageFill');
    var tag = document.getElementById('ageTag');
    if (fill) fill.style.width = Math.min(100, (day / RAT_LIFESPAN_DAYS) * 100) + '%';
    if (fill) fill.style.background = ratStage().id === 'old' ? '#8a6a3a' : (ratStage().id === 'adult' ? '#b08a44' : '#d9bf82');
    if (tag && typeof ratFur === 'function') tag.textContent = ratFur();
  } else {
    els.yearTag.textContent = seasonChar();
  }
    els.phaseTag.textContent = isNight ? '夜' : '昼';
    els.genTag.textContent = player.gen;
    els.nameTag.textContent = player.name;
    els.popTag.textContent = popCount();
    els.storeTag.textContent = Math.floor(nest.alive ? nest.store : 0);
    els.carryTag.textContent = player.carrying + '/' + carryMax();
    els.memTag.textContent = memories;
    els.objTag.innerHTML = objectiveHTML() + mutationRow();
    bar(els.hpF, els.hpV, player.hp);
    bar(els.hungerF, els.hungerV, player.hunger);
    bar(els.thirstF, els.thirstV, player.thirst);
    bar(els.stamF, els.stamV, player.stam);
    bar(els.disF, els.disV, player.dis);
    bar(els.scentF, els.scentV, player.scent);
    UI.setCombo(combo);
    if (els.feedCount) els.feedCount.textContent = '见闻 ' + totalWitnessed + '/24';
    if (els.echoTag) {
      const parts = [];
      if (impact.grain >= 1) parts.push('存粮 <b>' + Math.floor(impact.grain) + '</b>');
      if (impact.plague >= 1) parts.push('病气 <b>' + Math.floor(impact.plague) + '</b>');
      if (impact.water >= 1) parts.push('脏水 <b>' + Math.floor(impact.water) + '</b>');
      if (impact.holes >= 1) parts.push('洞 <b>' + impact.holes + '</b>');
      if (plague >= 1) parts.push('城里疫气 <b>' + Math.floor(plague) + '%</b>');
      els.echoTag.innerHTML = parts.length ? '<b>鼠账</b>　' + parts.join(' · ') : '';
    }
  }

  function mutationRow() {
    if (!mutations.length) return '';
    const parts = mutations.map(function (id) {
      const m = MUTATIONS.filter(function (q) { return q.id === id; })[0];
      return m ? '<span>' + m.icon + ' ' + m.name + '</span>' : '';
    }).join('');
    return '<div class="mutRow"><b>突变</b> ' + parts + '</div>';
  }

  function updateEventTags() {
    const tag = els.eventTag;
    if (!tag) return;
    if (!player || !player.alive || state !== 'play' || !activeEvents.length) {
      tag.style.display = 'none';
      return;
    }
    let best = null, bd = 1e9;
    for (const ev of activeEvents) {
      if (ev.witnessed) continue;
      const d = dist2(player.x, player.z, ev.x, ev.z);
      if (d < bd) { bd = d; best = ev; }
    }
    if (!best) { tag.style.display = 'none'; return; }
    projV.set(best.x, GROUND_Y + 1.75, best.z);
    projV.project(camera);
    if (projV.z > 1) { tag.style.display = 'none'; return; }
    let x = (projV.x * 0.5 + 0.5) * window.innerWidth;
    let y = (-projV.y * 0.5 + 0.5) * window.innerHeight;
    const m = 44;
    x = clamp(x, m, window.innerWidth - m);
    y = clamp(y, m, window.innerHeight - m);
    tag.style.display = 'block';
    tag.style.left = x + 'px';
    tag.style.top = y + 'px';
    const near = bd < 6.5;
    tag.innerHTML = '史<small>' + (best.def.ratName || best.def.title) + (near ? ' · Q 观察' : ' · ' + Math.round(bd) + '步') + '</small>';
    tag.style.color = near ? '#ffe9a8' : '#e8c98a';
    tag.style.fontSize = near ? '20px' : '16px';
  }

  function frame() {
    updateEventTags();
  }

  UI.renderFeed = renderFeed;
  UI.updateHUD = updateHUD;
  UI.updateEventTags = updateEventTags;
  UI.frame = frame;
})();
