"""Wire lifespan into loop, player stats, HUD and year calculation."""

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


# 1) 脚本顺序：state 之后、player 之前
p = GAME / "index.html"
t = p.read_text(encoding="utf-8")
if "js/game/lifespan.js" not in t:
    anchor = '<script src="js/game/player.js"></script>'
    if anchor in t:
        t = t.replace(anchor, '<script src="js/game/lifespan.js"></script>\n' + anchor, 1)
    else:
        t = t.replace('<script src="js/game/loop.js"></script>', '<script src="js/game/lifespan.js"></script>\n<script src="js/game/loop.js"></script>', 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("  ok: script tag")

# 2) 主循环
patch("js/game/loop.js",
      "  worldTime += dt;",
      "  worldTime += dt;\n  if (typeof updateLifespan === 'function') updateLifespan(dt);",
      "loop hook")

# 3) 速度与饥饿
patch("js/game/player.js",
      "function speedStat() {",
      "function speedStat() {\n  const ageMul = (typeof ageSpeedMul === 'function') ? ageSpeedMul() : 1;",
      "speed ageMul")
patch("js/game/player.js",
      "    * (isNight ? (1 + getStat('nightSpeed') + 0.06) : 1);",
      "    * (isNight ? (1 + getStat('nightSpeed') + 0.06) : 1) * ageMul;",
      "speed apply")
patch("js/game/player-update.js",
      "  p.hunger = Math.max(0, p.hunger - 0.34 * hungerRate() * dt * (chan ? 0.5 : 1));",
      "  const ageHunger = (typeof ageHungerMul === 'function') ? ageHungerMul() : 1;\n  p.hunger = Math.max(0, p.hunger - 0.34 * hungerRate() * ageHunger * dt * (chan ? 0.5 : 1));",
      "hunger ageMul")

# 4) 年份变慢：12 天一年
patch("js/game/state.js",
      "function currentYear() { return Math.round(ERAS[eraIdx].year + day * ERAS[eraIdx].ypd); }",
      "function currentYear() {\n  const perYear = (typeof DAYS_PER_YEAR !== 'undefined') ? DAYS_PER_YEAR : 1;\n  return Math.round(ERAS[eraIdx].year + Math.floor(day / perYear) * ERAS[eraIdx].ypd);\n}",
      "year slow")

# 5) HUD：不显示公元，只显示冬天与身体
patch("js/ui/hud.js",
      "  els.yearTag.textContent = '公元 ' + currentYear() + ' 年 · ' + seasonChar();",
      "  if (typeof wintersSeen === 'function') {\n    els.yearTag.textContent = '它记得：第 ' + wintersSeen() + ' 个冬天 · ' + ratStage().label;\n  } else {\n    els.yearTag.textContent = seasonChar();\n  }",
      "hud winters")

# 6) 史册里保留年份（人写的）
patch("js/ui/codex.js",
      "  html += '<h3>一章 · 鼠目所见</h3>';",
      "  html += '<h3>一章 · 鼠目所见</h3>';\n  if (typeof ratYearsLived === 'function') html += '<div class=\"statSmall\">它过了 ' + Math.floor(ratYearsLived()) + ' 个冬天（约 ' + Math.round(ratYearsLived() * 12) + ' 个月）；人记作公元 ' + currentYear() + ' 年。</div>';",
      "codex years")
print("done")
