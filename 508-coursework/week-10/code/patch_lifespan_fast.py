"""Speed up lifespan (6 days/year) and add a rat-language age bar."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"

# ---- lifespan ----
p = GAME / "js" / "game" / "lifespan.js"
t = p.read_text(encoding="utf-8")
t = t.replace("const DAYS_PER_YEAR = 12;", "const DAYS_PER_YEAR = 6;")
t = t.replace("const RAT_LIFESPAN_DAYS = 24;   // 两个冬天", "const RAT_LIFESPAN_DAYS = 12;   // 两个冬天（6 天一年）")
t = t.replace("if (day < 6) return { id: 'young', label: '还小', speed: 1.06, hunger: 0.9 };",
              "if (day < 3) return { id: 'young', label: '还小', speed: 1.06, hunger: 0.9 };")
t = t.replace("if (day < 18) return { id: 'adult', label: '正当壮年', speed: 1.0, hunger: 1.0 };",
              "if (day < 9) return { id: 'adult', label: '正当壮年', speed: 1.0, hunger: 1.0 };")
t = t.replace("if (day >= 18 && !lifespanFlags.old) {", "if (day >= 9 && !lifespanFlags.old) {")
# 鼠的语言：毛色与脚步
if "function ratFur" not in t:
    t = t.replace("function ageSpeedMul()",
        "function ratFur() {\n  const s = ratStage().id;\n  if (s === 'young') return '毛色油亮 · 脚步轻';\n  if (s === 'old') return '毛色稀疏 · 脚步拖';\n  return '毛色发灰 · 脚步稳';\n}\n\nfunction ageSpeedMul()", 1)
p.write_text(t, encoding="utf-8", newline="")
print("lifespan updated")

# ---- HUD markup ----
p = GAME / "index.html"
t = p.read_text(encoding="utf-8")
old = '    <div class="row"><span id="yearTag">—</span><span id="phaseTag">—</span></div>'
new = '''    <div class="row"><span id="yearTag">—</span><span id="phaseTag">—</span></div>
    <div id="ageWrap" style="display:flex;align-items:center;gap:7px;margin:3px 0 4px">
      <div style="flex:1;height:3px;background:rgba(120,96,58,.30)"><div id="ageFill" style="height:3px;width:0%;background:#d9bf82"></div></div>
      <span id="ageTag" style="font-size:10.5px;color:#9c8f77;white-space:nowrap">毛色油亮 · 脚步轻</span>
    </div>'''
if "ageFill" not in t:
    t = t.replace(old, new, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("hud markup added")
else:
    print("hud markup already")

# ---- HUD update ----
p = GAME / "js" / "ui" / "hud.js"
t = p.read_text(encoding="utf-8")
old = """  if (typeof wintersSeen === 'function') {
    els.yearTag.textContent = '它记得：第 ' + wintersSeen() + ' 个冬天 · ' + ratStage().label;
  } else {
    els.yearTag.textContent = seasonChar();
  }"""
new = """  if (typeof wintersSeen === 'function') {
    els.yearTag.textContent = '它记得：第 ' + wintersSeen() + ' 个冬天 · ' + ratStage().label;
    var fill = document.getElementById('ageFill');
    var tag = document.getElementById('ageTag');
    if (fill) fill.style.width = Math.min(100, (day / RAT_LIFESPAN_DAYS) * 100) + '%';
    if (fill) fill.style.background = ratStage().id === 'old' ? '#8a6a3a' : (ratStage().id === 'adult' ? '#b08a44' : '#d9bf82');
    if (tag && typeof ratFur === 'function') tag.textContent = ratFur();
  } else {
    els.yearTag.textContent = seasonChar();
  }"""
if "ageFill" not in t:
    t = t.replace(old, new, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("hud update added")
else:
    print("hud update already")

# ---- 测试同步 ----
p = Path(__file__).resolve().parents[2] / "week-10" / "tests" / "tests" / "unit" / "lifespan.spec.js"
t = p.read_text(encoding="utf-8")
t = t.replace("it('12 天一年，24 天两年'", "it('6 天一年，12 天两年'")
t = t.replace("expect(src).toContain('DAYS_PER_YEAR = 12');", "expect(src).toContain('DAYS_PER_YEAR = 6');")
t = t.replace("expect(src).toContain('RAT_LIFESPAN_DAYS = 24');", "expect(src).toContain('RAT_LIFESPAN_DAYS = 12');")
t = t.replace("it('年份变慢：12 天一年'", "it('年份变慢：6 天一年'")
p.write_text(t, encoding="utf-8", newline="")
print("tests updated")
