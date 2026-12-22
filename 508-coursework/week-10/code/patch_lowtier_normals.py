from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
p = GAME / "js" / "game" / "perf.js"
t = p.read_text(encoding="utf-8")

old = "      try { renderer.shadowMap.enabled = false; } catch (e) { /* ignore */ }"
new = """      try { renderer.shadowMap.enabled = false; } catch (e) { /* ignore */ }
      // 关掉法线贴图：低端机上这是每像素最贵的一项
      try {
        for (const m of [matGround, matWall, matProp, matRoof, matJar, matBark, matSack]) {
          if (m && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
        }
      } catch (e) { /* ignore */ }"""

if new in t:
    print("already patched")
else:
    assert old in t, "anchor missing"
    p.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print("perf patched")
