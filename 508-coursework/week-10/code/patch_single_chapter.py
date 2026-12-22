"""Pivot to a single chapter: 1640, rat as a witness who does not understand."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel, old, new, label, count=1):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    p.write_text(t.replace(old, new, count), encoding="utf-8", newline="")
    print(f"  ok: {label}")


# 1) 只加载 1640 这一章
for f in ["era-1-song", "era-2-plague", "era-4-1910", "era-5-1958", "era-6-2020"]:
    patch("index.html", f'<script src="js/data/{f}.js"></script>\n', "", f"drop {f}")

# 2) 标题与按钮
patch("index.html", "<title>陋巷纪年 · 鼠目观史</title>", "<title>陋巷纪年 · 一章：1640</title>", "page title")
patch("index.html", "重新开始千年", "重新开始这一章", "restart copy")

# 3) 开场与纪元名
patch("js/ui/screens.js", "els.intTitle.textContent = '纪元' + era.numeral + ' · ' + era.name;",
      "els.intTitle.textContent = '一章 · ' + era.name;", "interlude title")

# 4) 目标文本：一章，不再有迁徙
old_obj = GAME.joinpath("js/game/objective.js").read_text(encoding="utf-8")
start = old_obj.index("function objectiveHTML() {")
end = old_obj.index("function computePrompt() {")
new_obj = """function objectiveHTML() {
  const e = ERAS[eraIdx];
  const wit = eraWitnessCount();
  const rows = [];
  rows.push(mark(wit >= e.goals.witness) + ' 你看见 ' + wit + '/' + e.goals.witness + ' 件想不明白的事');
  rows.push(mark(nest.alive && nest.level >= 2) + ' 窝 ' + (nest.alive ? nest.level : 0) + '/2 级');
  rows.push(mark(popCount() >= 2) + ' 同窝 ' + popCount() + '/2');
  rows.push('<span class="ev">M 走完这一章</span>');
  return rows.join('<br>');
}
"""
t = old_obj[:start] + new_obj + old_obj[end:]
GAME.joinpath("js/game/objective.js").write_text(t, encoding="utf-8", newline="")
print("  ok: objective")

# 5) 终章门槛：看见 3 件 + 同窝 2 只
patch("js/game/migrate.js",
      "function tryFinale() {\n  if (!nest.alive) { toast('杩欓噷杩橀渶瑕佷竴涓发', 'warn'); return; }",
      "function tryFinale() {\n  if (!nest.alive) { toast('这里还需要一个窝', 'warn'); return; }", "finale text")
patch("js/game/migrate.js",
      "if (popCount() < 3) { toast('绉嶇兢闇€鑷冲皯 3 鍙紙绻佽偛骞煎唇锛?, 'warn'); return; }",
      "if (popCount() < 2) { toast('同窝至少 2 只（繁殖幼崽）', 'warn'); return; }", "finale pups")

# 6) 观察卡：只给鼠看见的，不给解释
patch("js/ui/observe.js",
      "    els.obsFact.innerHTML = '<b>鍙插疄</b>銆€' + def.fact;",
      "    els.obsFact.innerHTML = '';   // 这一版不解释：鼠不懂人话，也不懂这场病", "hide fact")
patch("js/ui/observe.js",
      "      disp.style.display = 'block';",
      "      disp.style.display = 'none';  // 争论留在案卷里，不在游戏里", "hide dispute")

print("done")
