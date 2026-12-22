'use strict';
/* =========================================================================
   陋巷纪年 · core/house-meshes —— 房屋屋顶、屋脊、烟囱、窗、门框
   ========================================================================= */
function shade(c) {
  // 瓦缝里的屋面压暗，免得从瓦垄之间露出亮色
  const m = /^#([0-9a-f]{6})$/i.exec(c || '');
  if (!m) return c;
  const v = parseInt(m[1], 16);
  const r = Math.round(((v >> 16) & 255) * 0.5);
  const g = Math.round(((v >> 8) & 255) * 0.5);
  const b = Math.round((v & 255) * 0.5);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function buildHouseMeshes(era) {
  const gy = GROUND_Y;
  const roofC = era.pal.roof || ['#8a4a2e', '#93512f'];
  for (let rk = 0; rk < houseRects.length; rk++) {
    const r = houseRects[rk];
    const w = r.x1 - r.x0 + 1, d = r.y1 - r.y0 + 1;
    const cx = (r.x0 + r.x1) / 2 + 0.5, cz = (r.y0 + r.y1) / 2 + 0.5;
    const wh = r.h || 1.9;
    // 墙体实例
    for (let x = r.x0; x <= r.x1; x++) for (let y = r.y0; y <= r.y1; y++) {
      if (map[idx(x, y)] === T.WALL) setWall(x, y, wh, era.pal.wall[(x + y) % era.pal.wall.length], rk);
    }
    if (r.noRoof) continue;
    const rise = 0.48, over = 0.14;
    const rc = roofC[(r.x0 + r.y0) % roofC.length], rc2 = roofC[(r.x0 + r.y0 + 1) % roofC.length];
    const baseY = GROUND_Y + wh;
    const tileC = era.pal.roof ? era.pal.roof[0] : '#6a3a26';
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
          addRoofBox(cx, midY, cz + side * midD, wideSide + 0.34, 0.1, len, seg ? shade(rc2) : shade(rc), rx, 0, rk);
        } else {
          addRoofBox(cx + side * midD, midY, cz, len, 0.1, wideSide + 0.34, seg ? shade(rc2) : shade(rc), 0, rz, rk);
        }
        // 瓦垄：筒瓦（半圆）与板瓦（平）交替，跟着这一折走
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
              pushPan(cx + off, midY + 0.062, cz + side * midD, len * 0.98, side * ang, 0, shade(tc));
            }
          } else {
            if (cover) {
              pushTile(cx + side * (midD + 0.075 * Math.sin(ang)),
                midY + 0.075 * Math.cos(ang),
                cz + off, len * 0.98, 0, tc, 0.052, -side * ang);
            } else {
              pushPan(cx + side * midD, midY + 0.062, cz + off, len * 0.98, 0, -side * ang, shade(tc));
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
    // 翼角：四角起翘（中式屋顶的签名）
    for (let sx = -1; sx <= 1; sx += 2) {
      for (let sz = -1; sz <= 1; sz += 2) {
        const ex = alongZ ? cx + sx * (wideSide / 2 + 0.10) : cx + sx * (half + 0.10);
        const ez = alongZ ? cz + sz * (half + 0.10) : cz + sz * (wideSide / 2 + 0.10);
        for (let k = 0; k < 2; k++) {
          const f = k;
          addRoofBox(ex + sx * f * 0.16, baseY + P[0].y + 0.05 + f * 0.10,
            ez + sz * f * 0.16,
            0.24, 0.06, 0.14, rc2,
            -sz * (0.20 + f * 0.18), sx * (0.20 + f * 0.18), rk);
        }
      }
    }
    // 脊兽（两端的鸱吻，只做个剪影）
    if (alongZ) {
      addRoofBox(r.x0 + 0.16, baseY + rise + 0.36, cz, 0.15, 0.26, 0.17, rc2, 0, 0.14, rk);
      addRoofBox(r.x1 + 0.84, baseY + rise + 0.36, cz, 0.15, 0.26, 0.17, rc2, 0, -0.14, rk);
    } else {
      addRoofBox(cx, baseY + rise + 0.36, r.y0 + 0.16, 0.17, 0.26, 0.15, rc2, 0.14, 0, rk);
      addRoofBox(cx, baseY + rise + 0.36, r.y1 + 0.84, 0.17, 0.26, 0.15, rc2, -0.14, 0, rk);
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
    // 屋脊压条 + 烟囱
    addRoofBox(cx, baseY + rise + 0.14, cz, (w >= d ? w + 0.5 : 0.22), 0.16, (w >= d ? 0.22 : d + 0.5), era.pal.wood[0], 0, 0, rk);
    const chx = cx + (w >= d ? w * 0.28 : 0.1), chz = cz + (w >= d ? 0.1 : d * 0.28);
    addRoofBox(chx, baseY + rise + 0.42, chz, 0.3, 0.95, 0.3, era.pal.wall[0], 0, 0, rk);
    addRoofBox(chx, baseY + rise + 0.92, chz, 0.38, 0.1, 0.38, era.pal.roof ? era.pal.roof[0] : '#4a4a52', 0, 0, rk);
    // 窗（墙面暖光 + 木框）
    const winC = era.windowColor || '#e8b25a';
    for (let x = r.x0 + 2; x <= r.x1 - 2; x += 3) {
      if (getT(x, r.y1) === T.WALL) {
        pushProp(x + 0.5, GROUND_Y + 1.05, r.y1 + 1.01, 0.56, 0.54, 0.05, era.pal.wood[1] || era.pal.wood[0], {});
        pushGlow(x + 0.5, GROUND_Y + 1.05, r.y1 + 1.05, 0.36, 0.36, 0.04, winC, { house: rk, kind: 'window' });
      }
      if (getT(x, r.y0) === T.WALL) {
        pushProp(x + 0.5, GROUND_Y + 1.05, r.y0 - 0.01, 0.56, 0.54, 0.05, era.pal.wood[1] || era.pal.wood[0], {});
        pushGlow(x + 0.5, GROUND_Y + 1.05, r.y0 - 0.05, 0.36, 0.36, 0.04, winC, { house: rk, kind: 'window' });
      }
    }
    for (let y = r.y0 + 2; y <= r.y1 - 2; y += 3) {
      if (getT(r.x0, y) === T.WALL) {
        pushProp(r.x0 - 0.01, GROUND_Y + 1.05, y + 0.5, 0.05, 0.54, 0.56, era.pal.wood[1] || era.pal.wood[0], {});
        pushGlow(r.x0 - 0.05, GROUND_Y + 1.05, y + 0.5, 0.04, 0.36, 0.36, winC, { house: rk, kind: 'window' });
      }
      if (getT(r.x1, y) === T.WALL) {
        pushProp(r.x1 + 1.01, GROUND_Y + 1.05, y + 0.5, 0.05, 0.54, 0.56, era.pal.wood[1] || era.pal.wood[0], {});
        pushGlow(r.x1 + 1.05, GROUND_Y + 1.05, y + 0.5, 0.04, 0.36, 0.36, winC, { house: rk, kind: 'window' });
      }
    }
    // 门框
    if (r.doors) {
      for (const d of r.doors) {
        pushProp(d.x + 0.5, GROUND_Y + 0.92, d.z + 0.5, 0.96, 0.12, 0.12, era.pal.wood[1] || era.pal.wood[0], {});
        pushProp(d.x + 0.5, GROUND_Y + 0.04, d.z + 0.5, 0.98, 0.08, 0.98, '#3a2c1e', {});
      }
    }
  }
}

/* =========================================================================
   道具库（用方块与圆柱拼出年代物件）
   ========================================================================= */
