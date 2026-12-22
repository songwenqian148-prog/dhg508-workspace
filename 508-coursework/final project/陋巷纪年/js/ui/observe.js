'use strict';
/* =========================================================================
   陋巷纪年 · ui/observe —— 「鼠目所见」观察卡
   ========================================================================= */
(function () {
  const els = UI.els, S = UI.s;
  function openObserve(def, onClose) {
    S.obsCur = { def: def, onClose: onClose, done: false };
    els.observe.style.display = 'flex';
    els.obsYear.textContent = '鼠目所见 · ' + def.when;
    els.obsTitle.textContent = def.ratName || def.title;
    if (els.obsRole) els.obsRole.textContent = '人类的史书后来把它叫作「' + def.title + '」';
    els.obsPov.textContent = '';
    els.obsFact.innerHTML = '';   // 这一版不解释：鼠不懂人话，也不懂这场病
    els.obsFact.style.opacity = '0';
    // 两种（或三种）记载并置：让玩家看见史学的分歧，而不是一个结论
    let disp = document.getElementById('obsDispute');
    if (!disp) {
      disp = document.createElement('div');
      disp.id = 'obsDispute';
      disp.className = 'obsDispute';
      els.obsFact.parentNode.insertBefore(disp, els.obsFact.nextSibling);
    }
    if (def.dispute && def.dispute.length) {
      disp.innerHTML = '<b>同一件事，几种记法</b>' + def.dispute.map(function (d) {
        return '<div class="disRow"><em>' + d.src + '</em><p>' + d.text + '</p></div>';
      }).join('');
      disp.style.display = 'none';  // 争论留在案卷里，不在游戏里
    } else {
      disp.innerHTML = '';
      disp.style.display = 'none';
    }
    els.obsReward.textContent = '';
    els.obsHint.innerHTML = '老鼠不懂历史。它只闻到、听到、饿了、跑了。　按 <b>空格</b> 继续';
    els.obsHint.style.opacity = '0.35';
    const full = def.pov;
    let i = 0;
    clearInterval(S.obsTyping);
    S.obsTyping = setInterval(function () {
      i += 2;
      els.obsPov.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(S.obsTyping);
        S.obsTyping = null;
        els.obsFact.style.transition = 'opacity .6s';
        els.obsFact.style.opacity = '1';
        els.obsReward.textContent = '记忆 +1 ｜ 生命 +16 ｜ 体力 +30 ｜ 巢中存粮 +2';
        els.obsHint.style.transition = 'opacity .6s';
        els.obsHint.style.opacity = '1';
      }
    }, 26);
    sfx('witness');
  }

  function closeObserve() {
    if (!S.obsCur || S.obsCur.done) return;
    if (S.obsTyping) {
      clearInterval(S.obsTyping);
      S.obsTyping = null;
      els.obsPov.textContent = S.obsCur.def.pov;
      els.obsFact.style.opacity = '1';
      els.obsReward.textContent = '记忆 +1 ｜ 生命 +16 ｜ 体力 +30 ｜ 巢中存粮 +2';
      els.obsHint.style.opacity = '1';
      return;
    }
    S.obsCur.done = true;
    els.observe.style.display = 'none';
    const cb = S.obsCur.onClose;
    S.obsCur = null;
    if (cb) cb();
  }

  UI.openObserve = openObserve;
  UI.closeObserve = closeObserve;
})();
