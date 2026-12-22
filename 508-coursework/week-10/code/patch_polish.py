"""Polish pass: 12 fragments / 4 hypotheses surfaced in objective, minimap, prompt, interlude."""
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


# 1) 碎片状态 + 案板补全
patch("js/game/collect.js",
      "function boardHTML() {",
      """function fragmentsState() {
  if (typeof FRAGMENTS === 'undefined') return { found: 0, total: 0, hyps: [] };
  const hyps = HYPOTHESES.map(function (h) {
    const p = hypothesisProgress(h);
    return { id: h.id, title: h.title, count: p.count, need: h.need, sources: p.sources, done: p.done };
  });
  return { found: collected.length, total: FRAGMENTS.length, hyps: hyps };
}

function boardHTML() {""", "fragmentsState")

# 2) 拾取音效
patch("js/game/collect.js",
      "  toast('叼回：' + p.def.name + '（' + p.def.from + '）', 'good');",
      "  if (typeof sfx === 'function') sfx('forage');\n  toast('叼回：' + p.def.name + '（' + p.def.from + '）', 'good');", "pickup sfx")

# 3) 目标栏：碎片计数
patch("js/game/objective.js",
      "  rows.push('<span class=\"ev\">M 走完这一章</span>');",
      "  if (typeof collected !== 'undefined' && typeof FRAGMENTS !== 'undefined') {\n    rows.push('碎片 ' + collected.length + '/' + FRAGMENTS.length);\n  }\n  rows.push('<span class=\"ev\">M 走完这一章</span>');", "objective fragments")

# 4) 提示：靠近碎片
patch("js/game/objective.js",
      "  const ev = nearestEvent();",
      "  const fr = (typeof nearestFragment === 'function') ? nearestFragment() : null;\n  if (fr) { UI.setPrompt('E 叼回：' + fr.def.name); return; }\n  const ev = nearestEvent();", "prompt fragment")

# 5) 小地图：未捡的碎片
patch("js/ui/map.js",
      "    for (const ct of cats) dot(ct.x, ct.z, '#e03028', 4);",
      "    if (typeof fragmentPickups !== 'undefined') for (const fp of fragmentPickups) if (!fp.taken) dot(fp.x, fp.z, '#d9bf82', 3);\n    for (const ct of cats) dot(ct.x, ct.z, '#e03028', 4);", "minimap fragments")

# 6) 章节结尾：把拼出的说法写进 interlude
patch("js/ui/screens.js",
      "    els.interlude.classList.remove('hidden');",
      """    if (typeof fragmentsState === 'function') {
      const fs = fragmentsState();
      let s = '<div style="margin-top:16px;border-top:1px solid #3a3020;padding-top:12px">' +
        '<b style="color:#dcbf80;letter-spacing:.1em">它叼回来的碎片：' + fs.found + ' / ' + fs.total + '</b>';
      for (const h of fs.hyps) {
        s += '<div style="font-size:13px;color:#b8ab90;margin-top:4px">' + h.title +
          '　<span style="color:' + (h.done ? '#9ec48a' : '#9c8f77') + '">' +
          (h.done ? '可以成立' : '还缺 ' + (h.need - h.count) + ' 块') + '</span></div>';
      }
      s += '<div style="font-size:12px;color:#7e7159;margin-top:8px">它不认识这些字。它只是把东西叼回来。</div></div>';
      els.intBody.innerHTML += s;
    }
    els.interlude.classList.remove('hidden');""", "interlude fragments")

# 7) 判词记录：碎片与说法
patch("js/game/judge.js",
      "    quests: (typeof questLog !== 'undefined')",
      """    fragments: (typeof fragmentsState === 'function') ? (function () {
      const fs = fragmentsState();
      return { found: fs.found, total: fs.total, hypotheses: fs.hyps.filter(function (h) { return h.done; }).map(function (h) { return h.title; }) };
    })() : null,
    quests: (typeof questLog !== 'undefined')""", "judge fragments")

print("done")
