'use strict';
/* =========================================================================
   陋巷纪年 · ui/mutation —— 突变卡三选一
   ========================================================================= */
(function () {
  const els = UI.els, S = UI.s;
  function openMutation(cards, reason, onPick) {
    S.mutCards = cards;
    S.mutPick = onPick;
    els.mutCards.innerHTML = '';
    cards.forEach(function (c, i) {
      const d = document.createElement('div');
      d.className = 'mutCard';
      d.setAttribute('data-i', i);
      d.innerHTML = '<div class="num">' + (i + 1) + '</div><div class="ico">' + c.icon + '</div>' +
        '<div class="nm">' + c.name + '</div><div class="ds">' + c.desc + '</div>' +
        '<div class="tag">' + c.tag + '</div>';
      els.mutCards.appendChild(d);
    });
    els.mut.style.display = 'flex';
    sfx('achieve');
  }

  function pickMutation(i) {
    if (!S.mutCards[i] || !S.mutPick) return;
    const c = S.mutCards[i];
    const cb = S.mutPick;
    S.mutPick = null;
    els.mut.style.display = 'none';
    if (cb) cb(c);
  }

  UI.openMutation = openMutation;
  UI.pickMutation = pickMutation;
})();
