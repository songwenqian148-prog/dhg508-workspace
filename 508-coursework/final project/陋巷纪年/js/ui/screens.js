'use strict';
/* =========================================================================
   陋巷纪年 · ui/screens —— 纪元转场、血脉继承、终局画面
   ========================================================================= */
(function () {
  const els = UI.els;
  let interCb = null;
  function showInterlude(era, arg2, arg3) {
    let cb = null, nextEra = null;
    if (typeof arg2 === 'function') cb = arg2; else { nextEra = arg2; cb = arg3; }
    els.intYear.textContent = era.sub;
    els.intTitle.textContent = '一章 · ' + era.name;
    els.intBody.innerHTML = era.outro + (nextEra ?
      '<br><br><span style="color:#8a7c60">下一段历史已经开始了：<b style="color:#d9bf82">' + nextEra.year + ' 年 · ' + nextEra.name + '</b></span>' : '');
    els.intFacts.innerHTML = era.facts.map(function (f) { return '<div>' + f + '</div>'; }).join('');
    if (typeof fragmentsState === 'function') {
      const fs = fragmentsState();
      let s = '<div style="margin-top:16px;border-top:1px solid #3a3020;padding-top:12px">' +
        '<b style="color:#dcbf80;letter-spacing:.1em">它叼回来的碎片：' + fs.found + ' / ' + fs.total + '</b>';
      for (const h of fs.hyps) {
        s += '<div style="font-size:13px;color:#b8ab90;margin-top:4px">' + h.title +
          '　<span style="color:' + (h.done ? '#9ec48a' : '#9c8f77') + '">' +
          (h.done ? '可以成立' : '还缺 ' + (h.need - h.count) + ' 块') + '</span></div>';
      }
      if (typeof chapterEnding === 'function') { const ce = chapterEnding(); s += '<div style="margin-top:10px;color:#e8d9a0">' + ce.title + '</div><div style="font-size:13px;color:#b8ab90">' + ce.text + '</div>'; }
      s += '<div id="aiDraft" style="margin-top:14px;border-top:1px solid #3a3020;padding-top:10px;font-size:13px;color:#cbb27c">正在让 AI 根据它叼回来的碎片编一段……</div>';
      s += '<div id="judgeDraft" style="margin-top:14px;border-top:1px solid #3a3020;padding-top:10px;font-size:13px;color:#cbb27c">正在让评审写一段判词……</div>';
      s += '<div style="font-size:12px;color:#7e7159;margin-top:8px">它不认识这些字。它只是把东西叼回来。</div></div>';
      els.intBody.innerHTML += s;
    }
    els.interlude.classList.remove('hidden');
    if (typeof askReconstruct === 'function') {
      setTimeout(function () {
        askReconstruct(function (text, source) {
          const el = document.getElementById('aiDraft');
          if (!el) return;
          el.innerHTML = '<b style="color:#e8d9a0">AI 杜撰（不是史实）</b><br>' + text +
            '<div style="font-size:12px;color:#8a7c60;margin-top:6px">据它叼回来的碎片编的；来源：' + (source === 'llm' ? '模型' : '本地模板') + '。</div>';
        });
      }, 120);
    }
    if (typeof collectRunRecord === 'function') {
      setTimeout(function () {
        var rec = collectRunRecord();
        var endpoint = (typeof judgeEndpoint === 'function') ? judgeEndpoint() : '/api/judge';
        fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ record: rec }) })
          .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
          .then(function (j) {
            var el = document.getElementById('judgeDraft');
            if (!el) return;
            el.innerHTML = '<b style=color:#e8d9a0>判词（AI）</b><br>' + (j.verdict || '') +
              '<div style=font-size:12px;color:#8a7c60;margin-top:6px>来源：' + (j.source === 'deepseek' ? '模型' : '本地') + '</div>';
          })
          .catch(function () {
            var el = document.getElementById('judgeDraft');
            if (!el) return;
            var lv = (typeof localVerdict === 'function') ? localVerdict(rec) : null;
            el.innerHTML = '<b style=color:#e8d9a0>判词（本地）</b><br>' + ((lv && lv.verdict) || '这一章没有留下判词。');
          });
      }, 400);
    }
    interCb = cb;
    els.intBtn.textContent = nextEra ? '进入 ' + nextEra.year + ' 年' : '看 完 最 后 一 页';
    els.intBtn.onclick = function () {
      els.interlude.classList.add('hidden');
      const c = interCb;
      interCb = null;
      if (c) c();
    };
    sfx('witness');
  }

  function showInherit(sub) {
    els.inhSub.textContent = sub;
    els.inherit.classList.remove('hidden');
  }

  function hideInherit() { els.inherit.classList.add('hidden'); }

  function showGameOver(title, lines, victory) {
    els.overT.textContent = title;
    els.overBody.innerHTML = lines.map(function (l) { return l === '' ? '<br>' : l; }).join('<br>');
    els.gameover.classList.remove('hidden');
    els.gameover.style.display = victory ? 'flex' : '';
  }

  UI.showInterlude = showInterlude;
  UI.showInherit = showInherit;
  UI.hideInherit = hideInherit;
  UI.showGameOver = showGameOver;
})();
