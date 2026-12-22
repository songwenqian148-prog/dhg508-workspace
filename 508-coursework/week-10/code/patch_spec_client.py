"""Wire the speculation client into reconstruct.js and the ending screen."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel, old, new, label):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print("  already:", label)
        return
    if old not in t:
        print("  MISS:", label)
        return
    p.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print("  ok:", label)


# 1) 推测记录 + 请求 + 本地兜底
patch("js/game/reconstruct.js",
      "function askReconstruct(cb) {",
      """function speculationRecord() {
  const base = reconstructRecord();
  const evs = [];
  if (typeof ERAS !== 'undefined' && ERAS[eraIdx] && Array.isArray(ERAS[eraIdx].events)) {
    for (const ev of ERAS[eraIdx].events) {
      if (typeof witnessed !== 'undefined' && witnessed.indexOf(ev.id) >= 0) {
        evs.push({ title: ev.title, line: ev.line || '' });
      }
    }
  }
  return {
    chapter: base.chapter,
    fragments: base.fragments,
    hypotheses: base.hypotheses,
    witnessed: evs,
    mainline: base.mainline
  };
}

function localSpeculation(rec) {
  const names = (rec.fragments || []).map(function (f) { return f.name; }).slice(0, 5);
  const list = names.length ? names.join('、') : '几块说不清的东西';
  return {
    title: '（本地推测）它叼回来的东西只够说这么多',
    story: '它把' + list + '拖回窝里。人后来把这些东西并排放着，发现它们指向不止一种可能；' +
      '没有人能证明哪一种是真的。鼠不懂，它只是把纸带回来了。',
    evidence: names,
    assumptions: ['假设这些碎片都来自同一夜', '假设叼回来的顺序不重要'],
    certainty: '低',
    contradiction: '',
    source: 'local'
  };
}

function askSpeculation(cb) {
  const rec = speculationRecord();
  const done = function (data) { cb(data || localSpeculation(rec)); };
  let url = '/api/speculate';
  if (typeof location !== 'undefined' && location.protocol === 'file:') {
    url = 'http://127.0.0.1:8791/api/speculate';
  }
  const payload = JSON.stringify({ record: rec });
  const tryWorker = function () {
    fetch('https://louxiang.louxiang.workers.dev/api/speculate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload
    }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) { done(j && j.story ? j : localSpeculation(rec)); })
      .catch(function () { done(localSpeculation(rec)); });
  };
  try {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) { done(j && j.story ? j : localSpeculation(rec)); })
      .catch(function () {
        if (url.indexOf('http') < 0 || url.indexOf('127.0.0.1') >= 0) tryWorker();
        else done(localSpeculation(rec));
      });
  } catch (e) {
    done(localSpeculation(rec));
  }
}

function askReconstruct(cb) {""", "speculation client")

# 2) 结尾界面：推测卡片
patch("js/ui/screens.js",
      "    if (typeof askReconstruct === 'function') {",
      "    if (typeof askSpeculation === 'function') {\n      setTimeout(function () {\n        askSpeculation(function (d) {\n          const el = document.getElementById('aiDraft');\n          if (!el) return;\n          var html = '<b style=\"color:#e8d9a0\">推测（不是史实）</b>';\n          if (d.title) html += '<div style=\"color:#cbb27c;margin-top:4px\">' + d.title + '</div>';\n          html += '<div style=\"margin-top:6px;color:#ded4c1\">' + (d.story || '') + '</div>';\n          if (d.evidence && d.evidence.length) html += '<div style=\"font-size:12px;color:#9c8f77;margin-top:6px\">用到的碎片：' + d.evidence.join('、') + '</div>';\n          if (d.assumptions && d.assumptions.length) html += '<div style=\"font-size:12px;color:#9c8f77;margin-top:2px\">假设：' + d.assumptions.join('；') + '</div>';\n          if (d.contradiction) html += '<div style=\"font-size:12px;color:#c88a6a;margin-top:2px\">矛盾：' + d.contradiction + '</div>';\n          html += '<div style=\"font-size:12px;color:#8a7c60;margin-top:6px\">确信度：' + (d.certainty || '—') + '　来源：' + (d.source === 'deepseek' ? '模型' : '本地') + '</div>';\n          el.innerHTML = html;\n        });\n      }, 120);\n    }\n    if (false && typeof askReconstruct === 'function') {", "speculation UI")

print("done")
