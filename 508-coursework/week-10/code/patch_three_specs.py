"""Parallel speculations: accept a variant hint, client fires 3, UI renders 3 cards."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def patch_file(p, old, new, label):
    t = p.read_text(encoding="utf-8")
    if new in t:
        print("  already:", label)
        return
    if old not in t:
        print("  MISS:", label)
        return
    p.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print("  ok:", label)


# ---- server: variant hint ----
server = ROOT / "week-09" / "code" / "judge_server.py"
patch_file(server,
           "            {'role': 'user', 'content': '鼠的收集记录：\\n' + json.dumps(record, ensure_ascii=False)},\n        ],\n    }\n    req = urllib.request.Request(\n        API,\n        data=json.dumps(payload).encode('utf-8'),\n        headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key},\n    )\n    with urllib.request.urlopen(req, timeout=90) as resp:",
           "            {'role': 'user', 'content': '鼠的收集记录：\\n' + json.dumps(record, ensure_ascii=False) +\n             ('\\n本次推测的视角侧重：' + record.get('variant', '') + '。请给出与其它版本不同的推测。' if record.get('variant') else '')},\n        ],\n    }\n    req = urllib.request.Request(\n        API,\n        data=json.dumps(payload).encode('utf-8'),\n        headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key},\n    )\n    with urllib.request.urlopen(req, timeout=90) as resp:",
           "server variant")

# ---- worker: variant hint ----
worker = ROOT / "week-09" / "deploy" / "louxiang-worker" / "src" / "worker.js"
patch_file(worker,
           "        { role: 'user', content: '鼠的收集记录：\\n' + JSON.stringify(record) },",
           "        { role: 'user', content: '鼠的收集记录：\\n' + JSON.stringify(record) +\n          (record.variant ? '\\n本次推测的视角侧重：' + record.variant + '。请给出与其它版本不同的推测。' : '') },",
           "worker variant")

# ---- client: askSpeculations ----
client = ROOT / "final project" / "陋巷纪年" / "js" / "game" / "reconstruct.js"
patch_file(client,
           "function askSpeculation(cb) {",
           """function askSpeculations(cb) {
  const variants = ['偏向官府与封控', '偏向市井与流言', '偏向记载之间的矛盾'];
  const rec = speculationRecord();
  const jobs = variants.map(function (v) {
    return new Promise(function (resolve) {
      const payload = JSON.stringify({ record: Object.assign({}, rec, { variant: v }) });
      let url = '/api/speculate';
      if (typeof location !== 'undefined' && location.protocol === 'file:') {
        url = 'http://127.0.0.1:8791/api/speculate';
      }
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
        .then(function (j) { resolve(Object.assign({ variant: v }, j)); })
        .catch(function () {
          fetch('https://louxiang.louxiang.workers.dev/api/speculate', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload
          }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (j) { resolve(Object.assign({ variant: v }, j)); })
            .catch(function () { resolve(Object.assign({ variant: v }, localSpeculation(rec))); });
        });
    });
  });
  Promise.all(jobs).then(function (list) { cb(list); });
}

function askSpeculation(cb) {""",
           "client three variants")

# ---- UI: render three cards ----
screens = ROOT / "final project" / "陋巷纪年" / "js" / "ui" / "screens.js"
patch_file(screens,
           "    if (typeof askSpeculation === 'function') {",
           """    if (typeof askSpeculations === 'function') {
      setTimeout(function () {
        askSpeculations(function (list) {
          const el = document.getElementById('aiDraft');
          if (!el) return;
          let html = '<b style="color:#e8d9a0">三种推测（都不是史实）</b>';
          list.forEach(function (d, i) {
            html += '<div style="margin-top:10px;border-left:2px solid #4a3a26;padding-left:10px">' +
              '<div style="color:#8a7c60;font-size:12px">' + (i + 1) + ' · ' + (d.variant || '') + '</div>' +
              '<div style="color:#cbb27c">' + (d.title || '（无题）') + '</div>' +
              '<div style="color:#ded4c1;margin-top:4px">' + (d.story || '') + '</div>' +
              (d.assumptions && d.assumptions.length ? '<div style="font-size:12px;color:#9c8f77;margin-top:4px">假设：' + d.assumptions.join('；') + '</div>' : '') +
              (d.contradiction ? '<div style="font-size:12px;color:#c88a6a;margin-top:2px">矛盾：' + d.contradiction + '</div>' : '') +
              '<div style="font-size:12px;color:#8a7c60;margin-top:2px">确信度：' + (d.certainty || '—') + '</div>' +
              '</div>';
          });
          el.innerHTML = html;
        });
      }, 120);
    }
    if (false && typeof askSpeculation === 'function') {""",
           "UI three cards")

print("done")
