"""Draggable evidence board: assign fragments to hypotheses, progress from assignment."""

from pathlib import Path

p = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年" / "js" / "game" / "collect.js"
t = p.read_text(encoding="utf-8")

start = t.index("function fragmentsState()")
end = t.index("function updateCollect()")

new = r"""let boardAssign = {};   // 说法 id -> [碎片 id]，玩家自己摆的组合

function assignedIds() {
  const out = [];
  for (const k in boardAssign) for (const id of boardAssign[k]) if (out.indexOf(id) < 0) out.push(id);
  return out;
}

function autoAssign() {
  boardAssign = {};
  for (const id of collected) {
    const f = fragmentOf(id);
    if (!f || !f.supports || !f.supports.length) continue;
    const h = f.supports[0];
    if (!boardAssign[h]) boardAssign[h] = [];
    boardAssign[h].push(id);
  }
  if (typeof toast === 'function') toast('按来源各归各位。', 'good');
}

function fragmentsState() {
  if (typeof FRAGMENTS === 'undefined') return { found: 0, total: 0, hyps: [] };
  const hyps = HYPOTHESES.map(function (h) {
    const ids = boardAssign[h.id] || [];
    const frags = ids.map(fragmentOf).filter(Boolean);
    const sources = [];
    for (const f of frags) if (sources.indexOf(f.from) < 0) sources.push(f.from);
    return {
      id: h.id,
      title: h.title,
      count: frags.length,
      need: h.need,
      sources: sources,
      done: frags.length >= h.need
    };
  });
  return { found: collected.length, total: FRAGMENTS.length, hyps: hyps };
}

function boardHTML() {
  if (typeof FRAGMENTS === 'undefined') return '';
  let html = '<div class="boardHead">案板 · 把碎片拖到说法上（' + collected.length + ' / ' + FRAGMENTS.length + ' 块）</div>';
  html += '<div class="boardCols">';

  // 左：碎片池
  html += '<div class="fragPool"><div class="boardLabel">它叼回来的</div>';
  if (!collected.length) {
    html += '<div class="boardEmpty">还没有。巷子里发光的碎片，靠近按 E。</div>';
  }
  for (const id of collected) {
    const f = fragmentOf(id);
    if (!f) continue;
    const used = assignedIds().indexOf(id) >= 0;
    html += '<div class="fragCard' + (used ? ' used' : '') + '" draggable="true" data-id="' + id + '">' +
      '<b>' + f.name + '</b><span>' + f.from + '</span><em>' + f.note + '</em></div>';
  }
  html += '</div>';

  // 右：说法槽
  html += '<div class="hypCol"><div class="boardLabel">四种说法（拖进来）</div>';
  for (const h of HYPOTHESES) {
    const fs = fragmentsState().hyps.filter(function (x) { return x.id === h.id; })[0];
    const ids = boardAssign[h.id] || [];
    html += '<div class="hypSlot' + (fs.done ? ' done' : '') + '" data-hid="' + h.id + '">' +
      '<div class="hypTitle">' + h.title + '</div>' +
      '<div class="slotBox">' + ids.map(function (id) {
        const f = fragmentOf(id);
        return f ? '<span class="chip" data-hid="' + h.id + '" data-fid="' + id + '">' + f.name + ' ×</span>' : '';
      }).join('') + '</div>' +
      '<div class="hypMeta">' + (fs.done ? '可以成立' : '还缺 ' + Math.max(0, h.need - ids.length) + ' 块') +
      '　来源：' + (fs.sources.length ? fs.sources.join('、') : '—') + '</div>' +
      '</div>';
  }
  html += '</div></div>';
  html += '<div class="boardFoot">它不认识这些字。摆法是你的事。' +
    '<button class="boardBtn" id="autoAssign">按来源自动摆一遍</button></div>';
  return html;
}

function renderBoard() {
  const el = document.getElementById('board');
  if (!el) return;
  el.innerHTML = boardHTML();

  const cards = el.querySelectorAll('.fragCard');
  Array.prototype.forEach.call(cards, function (card) {
    card.addEventListener('dragstart', function (ev) {
      ev.dataTransfer.setData('text/plain', card.getAttribute('data-id'));
      ev.dataTransfer.effectAllowed = 'move';
    });
    card.addEventListener('click', function () { card.classList.toggle('picked'); });
  });

  const slots = el.querySelectorAll('.hypSlot');
  Array.prototype.forEach.call(slots, function (slot) {
    slot.addEventListener('dragover', function (ev) { ev.preventDefault(); slot.classList.add('over'); });
    slot.addEventListener('dragleave', function () { slot.classList.remove('over'); });
    slot.addEventListener('drop', function (ev) {
      ev.preventDefault();
      slot.classList.remove('over');
      const id = ev.dataTransfer.getData('text/plain');
      const hid = slot.getAttribute('data-hid');
      if (!id || !hid) return;
      boardAssign[hid] = boardAssign[hid] || [];
      if (boardAssign[hid].indexOf(id) < 0) boardAssign[hid].push(id);
      renderBoard();
    });
    // 点选模式：先点卡片，再点说法
    slot.addEventListener('click', function (ev) {
      if (ev.target.classList && ev.target.classList.contains('chip')) {
        const hid = ev.target.getAttribute('data-hid');
        const fid = ev.target.getAttribute('data-fid');
        boardAssign[hid] = (boardAssign[hid] || []).filter(function (x) { return x !== fid; });
        renderBoard();
        return;
      }
      const picked = el.querySelector('.fragCard.picked');
      if (!picked) return;
      const id = picked.getAttribute('data-id');
      const hid = slot.getAttribute('data-hid');
      boardAssign[hid] = boardAssign[hid] || [];
      if (boardAssign[hid].indexOf(id) < 0) boardAssign[hid].push(id);
      renderBoard();
    });
  });

  const auto = document.getElementById('autoAssign');
  if (auto) auto.addEventListener('click', function () { autoAssign(); renderBoard(); });
}

function chapterEnding() {
  const fs = fragmentsState();
  const done = fs.hyps.filter(function (h) { return h.done; });
  if (!done.length) {
    return {
      id: 'none',
      title: '它什么都没弄明白',
      text: '它叼回来 ' + fs.found + ' 块碎片，可没有一种说法凑齐了来源。它只记得：巷子空了，粮少了，人开始蒙脸。'
    };
  }
  if (done.length === 1) {
    return {
      id: done[0].id,
      title: '它只拼出一种说法',
      text: '「' + done[0].title + '」——这是它摆出来的碎片唯一能凑齐的说法。它不知道这是不是真的，它只认得这些味道。'
    };
  }
  return {
    id: 'many',
    title: '它拼出了 ' + done.length + ' 种说法',
    text: '「' + done.map(function (h) { return h.title; }).join('」「') + '」——它们互相打架。鼠不懂，它只是把东西都叼了回来；' +
      '人后来为哪一种是真吵了很多年。'
  };
}

function toggleBoard() {
  const el = document.getElementById('board');
  if (!el) return;
  boardOpen = !boardOpen;
  if (boardOpen) {
    renderBoard();
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
  }
}

"""
t = t[:start] + new + t[end:]
# updateCollect 改用 renderBoard
t = t.replace("    if (el) el.innerHTML = boardHTML();", "    if (el) renderBoard();")
p.write_text(t, encoding="utf-8", newline="")
print("board rewritten")

# ---- CSS：木刻 / 纸 ----
idx = p.parents[2] / "index.html"
h = idx.read_text(encoding="utf-8")
css = """<style>
/* 木刻 / 纸：案板与标题 */
#board{width:min(860px,94vw);max-height:84vh;overflow:auto;background:#e8dfc9;color:#1a1510;
  border:3px double #1a1510;box-shadow:0 0 0 2px #e8dfc9,0 0 0 4px #1a1510,0 24px 60px rgba(0,0,0,.75);
  font-family:"Songti SC","STSong",serif;padding:18px 20px}
#board .boardHead{font-size:17px;letter-spacing:.14em;border-bottom:2px solid #1a1510;padding-bottom:8px;margin-bottom:12px}
#board .boardCols{display:flex;gap:16px;align-items:flex-start}
#board .fragPool{flex:1 1 44%;min-width:0}
#board .hypCol{flex:1 1 56%;min-width:0}
#board .boardLabel{font-size:12px;letter-spacing:.2em;color:#7a3b2a;margin-bottom:6px}
#board .boardEmpty{font-size:13px;color:#6b5f4a}
#board .fragCard{background:#f4eddc;border:1px solid #1a1510;padding:7px 9px;margin-bottom:7px;cursor:grab;
  box-shadow:2px 2px 0 #1a1510}
#board .fragCard.used{opacity:.45;text-decoration:line-through}
#board .fragCard.picked{outline:3px solid #a8552f;outline-offset:2px}
#board .fragCard b{display:block;font-size:14px}
#board .fragCard span{font-size:11px;color:#7a3b2a;letter-spacing:.08em}
#board .fragCard em{display:block;font-style:normal;font-size:12px;color:#4a4030;margin-top:2px}
#board .hypSlot{border:2px solid #1a1510;background:#f9f3e4;padding:8px 10px;margin-bottom:9px;min-height:64px}
#board .hypSlot.done{background:#e6ead4;border-color:#3f5a32}
#board .hypSlot.over{background:#fff8d8;outline:2px dashed #a8552f}
#board .hypTitle{font-size:13px;font-weight:600;margin-bottom:4px}
#board .slotBox{min-height:22px;display:flex;flex-wrap:wrap;gap:5px;margin:4px 0}
#board .chip{background:#1a1510;color:#e8dfc9;font-size:11px;padding:2px 6px;cursor:pointer;letter-spacing:.04em}
#board .hypMeta{font-size:11px;color:#6b5f4a}
#board .boardFoot{font-size:12px;color:#6b5f4a;border-top:1px solid #b8a98a;margin-top:12px;padding-top:8px;display:flex;justify-content:space-between;align-items:center}
#board .boardBtn{background:#1a1510;color:#e8dfc9;border:none;padding:5px 12px;font-family:inherit;font-size:12px;cursor:pointer;letter-spacing:.1em}
</style>
"""
if '木刻 / 纸：案板与标题' not in h:
    h = h.replace('</head>', css + '</head>', 1)
    idx.write_text(h, encoding="utf-8", newline='')
    print("board css added")
