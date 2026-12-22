"""Rebuild roofs with 举折 (curved slope) and 起翘 (upturned eave)."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"

# 1) pushTile 支持 rz（坡面沿 X 的屋顶要把瓦垄绕 Z 转）
p = GAME / "js" / "core" / "prop-emit.js"
t = p.read_text(encoding="utf-8")
t = t.replace(
    """function pushTile(x, y, z, len, rx, c, r) {
  tileList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, c: c, r: r || 0.055 });
}""",
    """function pushTile(x, y, z, len, rx, c, r, rz) {
  tileList.push({ x: x, y: y, z: z, len: len, rx: rx || 0, rz: rz || 0, c: c, r: r || 0.055 });
}""")
p.write_text(t, encoding="utf-8", newline="")

p = GAME / "js" / "core" / "build-props.js"
t = p.read_text(encoding="utf-8")
t = t.replace("dummy.rotation.set(p.rx, 0, 0);", "dummy.rotation.set(p.rx, 0, p.rz || 0);")
p.write_text(t, encoding="utf-8", newline="")

# 2) 屋顶主体：两折屋面 + 起翘檐口 + 瓦垄
p = GAME / "js" / "core" / "house-meshes.js"
t = p.read_text(encoding="utf-8")
start = "    const tileC = era.pal.roof ? era.pal.roof[0] : '#6a3a26';"
end = "    // 屋脊压条 + 烟囱"
i = t.index(start)
j = t.index(end)

new_block = r"""    const tileC = era.pal.roof ? era.pal.roof[0] : '#6a3a26';
    const tileC2 = era.pal.roof ? (era.pal.roof[1] || era.pal.roof[0]) : '#7a4430';
    const woodC = era.pal.wood[0];
    const alongZ = w >= d;                       // 坡面沿 z（房子宽大于深）
    const across = alongZ ? w : d;               // 屋脊方向长度
    const wideSide = alongZ ? w : d;
    const deepSide = alongZ ? d : w;
    const half = deepSide / 2 + over;
    // 举折：檐口外挑并略翘，中段折一次，脊最高
    const P = [
      { d: half + 0.28, y: 0.24 },
      { d: half * 0.50, y: rise * 0.54 },
      { d: 0.05, y: rise }
    ];
    for (let side = -1; side <= 1; side += 2) {
      for (let seg = 0; seg < 2; seg++) {
        const a = P[seg], b = P[seg + 1];
        const dd = Math.abs(a.d - b.d);
        const dy = b.y - a.y;
        const len = Math.sqrt(dd * dd + dy * dy) + 0.06;
        const ang = Math.atan2(dy, dd);
        const midD = (a.d + b.d) / 2;
        const midY = baseY + (a.y + b.y) / 2;
        const rx = alongZ ? side * ang : 0;
        const rz = alongZ ? 0 : -side * ang;
        if (alongZ) {
          addRoofBox(cx, midY, cz + side * midD, wideSide + 0.34, 0.1, len, seg ? rc2 : rc, rx, 0, rk);
        } else {
          addRoofBox(cx + side * midD, midY, cz, len, 0.1, wideSide + 0.34, seg ? rc2 : rc, 0, rz, rk);
        }
        // 瓦垄：沿宽度一根一根，跟着这一折走
        const cols = Math.min(80, Math.floor((across + 0.2) / 0.22));
        for (let t = 0; t <= cols; t++) {
          const off = -across / 2 + 0.08 + t * 0.22;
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
        }
      }
      // 封檐板：贴在最外一折的檐口
      const eaveD = P[0].d;
      if (alongZ) {
        addRoofBox(cx, baseY + P[0].y - 0.02, cz + side * eaveD, wideSide + 0.38, 0.1, 0.07, woodC, 0, 0, rk);
      } else {
        addRoofBox(cx + side * eaveD, baseY + P[0].y - 0.02, cz, 0.07, 0.1, wideSide + 0.38, woodC, 0, 0, rk);
      }
      // 椽子：檐下，跟着第一折的角度
      const a0 = P[0], b0 = P[1];
      const ang0 = Math.atan2(b0.y - a0.y, Math.abs(a0.d - b0.d));
      const raftD = eaveD - 0.34;
      const raftY = baseY + P[0].y - 0.16;
      for (let t = 0; t * 0.52 <= across; t++) {
        const off = -across / 2 + 0.28 + t * 0.52;
        if (alongZ) {
          addRoofBox(cx + off, raftY, cz + side * raftD, 0.055, 0.075, 0.66, woodC, side * ang0, 0, rk);
        } else {
          addRoofBox(cx + side * raftD, raftY, cz + off, 0.66, 0.075, 0.055, woodC, 0, -side * ang0, rk);
        }
      }
    }
    // 屋脊（压顶）
    if (alongZ) {
      addRoofBox(cx, baseY + rise + 0.09, cz, wideSide + 0.46, 0.18, 0.3, rc2, 0, 0, rk);
      addRoofBox(r.x0 + 0.42, baseY + rise * 0.44, cz, 0.13, rise * 0.86, deepSide * 0.56, woodC, 0, 0, rk);
      addRoofBox(r.x1 + 0.58, baseY + rise * 0.44, cz, 0.13, rise * 0.86, deepSide * 0.56, woodC, 0, 0, rk);
    } else {
      addRoofBox(cx, baseY + rise + 0.09, cz, 0.3, 0.18, wideSide + 0.46, rc2, 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y0 + 0.42, wideSide * 0.56, rise * 0.86, 0.13, woodC, 0, 0, rk);
      addRoofBox(cx, baseY + rise * 0.44, r.y1 + 0.58, wideSide * 0.56, rise * 0.86, 0.13, woodC, 0, 0, rk);
    }
"""
t = t[:i] + new_block + t[j:]
p.write_text(t, encoding="utf-8", newline="")

print("roofs rebuilt with curve + upturn")
