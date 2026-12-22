"""Tune tile density: finer rows, no misplaced tile ends."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
p = GAME / "js" / "core" / "house-meshes.js"
t = p.read_text(encoding="utf-8")

# 更密更细的瓦垄
t = t.replace("for (let t = 0; t * 0.2 <= w + 0.2; t++)", "for (let t = 0; t * 0.13 <= w + 0.2; t++)")
t = t.replace("for (let t = 0; t * 0.2 <= d + 0.2; t++)", "for (let t = 0; t * 0.13 <= d + 0.2; t++)")
t = t.replace("const px = r.x0 + 0.08 + t * 0.2;", "const px = r.x0 + 0.05 + t * 0.13;")
t = t.replace("const pz = r.y0 + 0.08 + t * 0.2;", "const pz = r.y0 + 0.05 + t * 0.13;")
t = t.replace(", slope, -ang, tc, 0.07);", ", slope * 0.94, -ang, tc, 0.045);")
t = t.replace(", slope, ang, tc, 0.07);", ", slope * 0.94, ang, tc, 0.045);")

# 去掉错位的瓦当（檐口已有封檐板）
import re
t = re.sub(r"\n\s*pushTile\([^;]*?baseY \+ 0\.02[^;]*?\);", "", t)

p.write_text(t, encoding="utf-8", newline="")
print("tuned", t.count("pushTile"), "tile pushes")
