'use strict';
/* =========================================================================
   陋巷纪年 · game/save —— 一次存档，能从标题页接着玩

   玩家反馈"关掉就重来"。这里在每段纪元开始时写一份快照（纪元、世代、
   成就、亮物、变异、支线记录），标题页出现「继续」按钮。
   巢穴与存粮不存（跨纪元本来就会重置），这一点在按钮上写清楚。
   ========================================================================= */
const SAVE_KEY = 'louxiang_save_v1';

function saveGame() {
  if (typeof state === 'undefined' || state !== 'play') return;
  try {
    const data = {
      v: 1,
      era: eraIdx,
      gens: gens.map(function (g) {
        return { gen: g.gen, name: g.name, born: g.born, died: g.died, cause: g.cause, genes: g.genes, muts: g.muts };
      }),
      achievements: Object.assign({}, achievements),
      hoard: hoard.slice(),
      mutations: mutations.slice(),
      questFlags: (typeof questFlags !== 'undefined') ? Object.assign({}, questFlags) : {},
      questLog: (typeof questLog !== 'undefined') ? questLog.slice() : [],
      at: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* 隐私模式写不进去就算了 */ }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || d.v !== 1 || typeof d.era !== 'number') return null;
    return d;
  } catch (e) { return null; }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
}

function applySave(d) {
  if (!d) return;
  if (Array.isArray(d.gens) && d.gens.length) {
    gens.length = 0;
    d.gens.forEach(function (g) { gens.push(g); });
  }
  if (d.achievements && typeof d.achievements === 'object') {
    for (const k in d.achievements) achievements[k] = d.achievements[k];
  }
  if (Array.isArray(d.hoard)) { hoard.length = 0; d.hoard.forEach(function (x) { hoard.push(x); }); }
  if (Array.isArray(d.mutations)) { mutations.length = 0; d.mutations.forEach(function (x) { mutations.push(x); }); }
  if (typeof questFlags !== 'undefined' && d.questFlags) {
    for (const k in d.questFlags) questFlags[k] = d.questFlags[k];
  }
  if (typeof questLog !== 'undefined' && Array.isArray(d.questLog)) {
    questLog.length = 0;
    d.questLog.forEach(function (x) { questLog.push(x); });
  }
  if (typeof UI !== 'undefined' && UI.updateHUD) UI.updateHUD();
}

function continueGame() {
  const d = loadGame();
  if (!d) return;
  startGame(d.era);
  applySave(d);
  toast('接着上次：纪元 ' + (d.era + 1) + '，第 ' + gens.length + ' 代', 'good');
}

/* 标题页的「继续」按钮 */
function mountContinueButton() {
  const d = loadGame();
  if (!d) return;
  const start = document.getElementById('startBtn');
  if (!start || !start.parentNode) return;
  if (document.getElementById('continueBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'continueBtn';
  btn.className = 'bigBtn';
  btn.style.marginTop = '10px';
  btn.textContent = '继续：纪元 ' + (d.era + 1) + ' · 第 ' + (d.gens ? d.gens.length : 1) + ' 代';
  btn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    continueGame();
  });
  start.parentNode.insertBefore(btn, start.nextSibling);
}

/* 标题页一出现就把「继续」挂上（不依赖开局） */
if (typeof window !== 'undefined') {
  window.addEventListener('load', function () {
    let n = 0;
    const timer = setInterval(function () {
      try { mountContinueButton(); } catch (e) { /* ignore */ }
      if (document.getElementById('continueBtn') || ++n > 20) clearInterval(timer);
    }, 300);
  });
}
