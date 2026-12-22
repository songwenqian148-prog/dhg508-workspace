'use strict';
/* =========================================================================
   陋巷纪年 · game/reconstruct —— 主线判定 + AI 杜撰

   玩家在不同阶段叼回的碎片不一样，能凑齐的「说法」也不一样。
   这里根据凑齐了哪几种说法，判定三条主线之一（或「两种都成立」），
   再把这些碎片交给 LLM，让它**基于游戏内容**编一段合理的杜撰。

   注意：杜撰不是史实。界面必须写明；提示词也要求它不得声称是史实。
   ========================================================================= */
function mainlineOf() {
  const fs = (typeof fragmentsState === 'function') ? fragmentsState() : { hyps: [], found: 0 };
  const done = fs.hyps.filter(function (h) { return h.done; });
  if (done.length >= 2) {
    return { id: 'split', title: '两种说法同时成立', line: '它们互相打架，谁也没法证明对方是假的。' };
  }
  if (done.length === 1) {
    const NAMES = {
      h1: '史记线：藏孤复仇',
      h2: '左传线：没有孤儿',
      h3: '杂剧线：药箱换子',
      h4: '别线：根本没有孤儿'
    };
    const id = done[0].id;
    return { id: 'single-' + id, title: NAMES[id] || '只有一种说法成立', line: '「' + done[0].title + '」——碎片只够撑起这一种。' };
  }
  return { id: 'none', title: '什么都没拼出来', line: '它叼回了一些东西，可凑不成一种说法。' };
}

function reconstructRecord() {
  const fs = (typeof fragmentsState === 'function') ? fragmentsState() : { found: 0, total: 0, hyps: [] };
  const frags = (typeof collected !== 'undefined' && typeof FRAGMENTS !== 'undefined')
    ? collected.map(function (id) {
      for (const f of FRAGMENTS) if (f.id === id) return { name: f.name, from: f.from, note: f.note };
      return null;
    }).filter(Boolean)
    : [];
  const era = (typeof ERAS !== 'undefined' && ERAS[eraIdx]) ? ERAS[eraIdx] : {};
  return {
    chapter: (era.name || '') + '（' + (era.sub || '') + '）',
    mainline: mainlineOf(),
    fragments: frags,
    hypotheses: fs.hyps.map(function (h) {
      return { title: h.title, count: h.count, need: h.need, done: h.done };
    })
  };
}

/* 本地兜底：没有模型时也能给出可读的「杜撰」 */
function localReconstruct(rec) {
  const names = rec.fragments.map(function (f) { return f.name; }).slice(0, 6);
  const list = names.length ? names.join('、') : '几块说不清的东西';
  return '（本地杜撰，未调用模型）它把' + list + '拖回窝里。人后来讲这段事时，' +
    '选了其中几块当证据；另外几块被忘在墙角。' + rec.mainline.line;
}

function askReconstruct(cb) {
  const rec = reconstructRecord();
  const done = function (text, source) {
    cb(text, source || 'local');
  };
  let url = '/api/reconstruct';
  if (typeof location !== 'undefined' && location.protocol === 'file:') {
    url = 'http://127.0.0.1:8791/api/reconstruct';
  }
  const payload = JSON.stringify({ record: rec });
  try {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) { done(j.text || localReconstruct(rec), 'llm'); })
      .catch(function () {
        // 线上（file:// 或静态托管）回落到 Worker
        if (url.indexOf('/api/') === 0) {
          fetch('https://louxiang.louxiang.workers.dev/api/reconstruct', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload
          }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (j) { done(j.text || localReconstruct(rec), 'llm'); })
            .catch(function () { done(localReconstruct(rec), 'local'); });
        } else {
          done(localReconstruct(rec), 'local');
        }
      });
  } catch (e) {
    done(localReconstruct(rec), 'local');
  }
}
