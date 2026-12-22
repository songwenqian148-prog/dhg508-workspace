"""Alternate pan/cover tiles, add eave caps, corner upturn and ridge ornaments."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"
p = GAME / "js" / "core" / "house-meshes.js"
t = p.read_text(encoding="utf-8")

old_loop = """        // 瓦垄：沿宽度一根一根，跟着这一折走
        const cols = Math.min(80, Math.floor((across + 0.2) / 0.14));
        for (let t = 0; t <= cols; t++) {
          const off = -across / 2 + 0.06 + t * 0.14;
          const tc = (seg === 0 && (t % 2)) ? tileC2 : tileC;
          if (alongZ) {
            pushTile(cx + off,
              midY + 0.075 * Math.cos(ang),
              cz + side * (midD + 0.075 * Math.sin(ang)),
              len * 0.98, side * ang, tc, 0.052);
          } else {
            pushTile(cx + side * (midD + 0.075 * Math.sin(ang)),
              midY + 0.075 * Math.cos(ang),
              cz + off, len * 0.98, 0, tc, 0.052, -side * ang);
          }
        }"""

new_loop = """        // 瓦垄：筒瓦（半圆）与板瓦（平）交替，跟着这一折走
        const ang0 = Math.atan2(P[1].y - P[0].y, Math.abs(P[0].d - P[1].d));
        const cols = Math.min(96, Math.floor((across + 0.2) / 0.13));
        for (let t = 0; t <= cols; t++) {
          const off = -across / 2 + 0.06 + t * 0.13;
          const tc = (t % 2) ? tileC2 : tileC;
          const cover = (t % 2) === 0;
          if (alongZ) {
            if (cover) {
              pushTile(cx + off,
                midY + 0.075 * Math.cos(ang),
                cz + side * (midD + 0.075 * Math.sin(ang)),
                len * 0.98, side * ang, tc, 0.052);
            } else {
              addRoofBox(cx + off, midY + 0.018, cz + side * midD,
                0.10, 0.026, len * 0.98, shade(tc), side * ang, 0, rk);
            }
          } else {
            if (cover) {
              pushTile(cx + side * (midD + 0.075 * Math.sin(ang)),
                midY + 0.075 * Math.cos(ang),
                cz + off, len * 0.98, 0, tc, 0.052, -side * ang);
            } else {
              addRoofBox(cx + side * midD, midY + 0.018, cz + off,
                len * 0.98, 0.026, 0.10, shade(tc), 0, -side * ang, rk);
            }
          }
          // 瓦当：檐口每根筒瓦的圆头
          if (seg === 0 && cover) {
            if (alongZ) {
              pushTile(cx + off, baseY + P[0].y + 0.07, cz + side * (P[0].d - 0.01),
                0.075, side * ang0, tc, 0.072);
            } else {
              pushTile(cx + side * (P[0].d - 0.01), baseY + P[0].y + 0.07,
                cz + off, 0.075, 0, tc, 0.072, -side * ang0);
            }
          }
        }"""

assert old_loop in t
t = t.replace(old_loop, new_loop, 1)

# 翼角 + 脊兽：插在「屋脊（压顶）」之前
anchor = "    // 屋脊（压顶）"
corner = """    // 翼角：四角起翘（中式屋顶的签名）
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sz = -1; sz <= 1; sz += 2) {
        const ex = alongZ ? cx + sx * (wideSide / 2 + 0.10) : cx + sx * (half + 0.10);
        const ez = alongZ ? cz + sz * (half + 0.10) : cz + sz * (wideSide / 2 + 0.10);
        for (let k = 0; k < 3; k++) {
          const f = k / 2;
          addRoofBox(ex + sx * f * 0.26, baseY + P[0].y + 0.08 + f * f * 0.44,
            ez + sz * f * 0.26,
            0.11, 0.08, 0.36, rc2,
            -sz * (0.22 + f * 0.55), sx * (0.22 + f * 0.55), rk);
        }
      }
    }
    // 脊兽（两端的鸱吻，只做个剪影）
    if (alongZ) {
      addRoofBox(r.x0 + 0.16, baseY + rise + 0.36, cz, 0.18, 0.36, 0.2, rc2, 0, 0.18, rk);
      addRoofBox(r.x1 + 0.84, baseY + rise + 0.36, cz, 0.18, 0.36, 0.2, rc2, 0, -0.18, rk);
    } else {
      addRoofBox(cx, baseY + rise + 0.36, r.y0 + 0.16, 0.2, 0.36, 0.18, rc2, 0.18, 0, rk);
      addRoofBox(cx, baseY + rise + 0.36, r.y1 + 0.84, 0.2, 0.36, 0.18, rc2, -0.18, 0, rk);
    }
"""
t = t.replace(anchor, corner + anchor, 1)
p.write_text(t, encoding="utf-8", newline="")
print("roofs: pan/cover + caps + corners + ornaments")
