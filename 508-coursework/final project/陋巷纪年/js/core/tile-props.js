'use strict';
/* =========================================================================
   陋巷纪年 · core/tile-props —— 每格地形上的物件（粮、尸、夹、巢、火堆、树）
   ========================================================================= */
function buildTileProps(era) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = idx(x, y), t = map[i], a = tileAmt[i];
    const cx = x + 0.5, cz = y + 0.5, gy = GROUND_Y;
    if (t === T.WALL || t === T.EMPTY) continue;
    if (t === T.FOOD && a > 0) {
      const s = 0.34 + Math.min(a, 9) / 9 * 0.36;
      // 散落的粮 + 麻袋（麻袋读起来比方块更像"粮"）
      pushProp(cx + 0.02, gy + 0.02, cz + 0.02, 0.66 * s, 0.05, 0.62 * s, era.pal.food[0], {});
      pushProp(cx, gy + 0.07, cz, 0.5 * s, 0.09, 0.48 * s, era.pal.food[1] || era.pal.food[0], {});
      pushSack(cx - 0.12, gy + 0.13, cz + 0.07, 0.135, '#d9c8a4', { ry: 0.5 });
      pushSack(cx + 0.12, gy + 0.12, cz - 0.08, 0.12, '#cdb992', { ry: -0.8 });
      if (a >= 5) pushSack(cx + 0.01, gy + 0.21, cz + 0.09, 0.105, '#dfcfa8', { ry: 1.2 });
    } else if (t === T.CRATE) {
      pushCrate(cx, gy + 0.38, cz, 0.86, 0.76, 0.86, era.pal.crate ? era.pal.crate[0] : '#7a5c38', { ry: ((x * 7 + y * 3) % 4) * 0.08 });
      pushProp(cx, gy + 0.79, cz, 0.9, 0.08, 0.9, era.pal.crate ? (era.pal.crate[1] || era.pal.crate[0]) : '#8a6a42', {});
      pushProp(cx + 0.44, gy + 0.38, cz, 0.04, 0.7, 0.8, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});
      pushProp(cx, gy + 0.38, cz + 0.44, 0.8, 0.7, 0.04, era.pal.crate ? era.pal.crate[1] : '#8a6a42', {});
    } else if (t === T.BARRIER) {
      pushProp(cx - 0.34, gy + 0.5, cz, 0.08, 0.95, 0.08, era.pal.barrier ? era.pal.barrier[0] : '#6a5a44', {});
      pushProp(cx + 0.34, gy + 0.5, cz, 0.08, 0.95, 0.08, era.pal.barrier ? era.pal.barrier[0] : '#6a5a44', {});
      pushProp(cx, gy + 0.78, cz, 0.92, 0.07, 0.06, era.pal.barrier ? era.pal.barrier[1] || era.pal.barrier[0] : '#7a6a50', {});
      pushProp(cx, gy + 0.48, cz, 0.92, 0.07, 0.06, era.pal.barrier ? era.pal.barrier[1] || era.pal.barrier[0] : '#7a6a50', {});
    } else if (t === T.CORPSE) {
      pushProp(cx, gy + 0.06, cz, 1.0, 0.12, 0.42, era.pal.corpse[0], { ry: ((x + y) % 2) * 1.57 });
      pushProp(cx + 0.36, gy + 0.12, cz + 0.05, 0.2, 0.2, 0.22, era.pal.corpse[1] || era.pal.corpse[0], {});
      pushProp(cx - 0.12, gy + 0.14, cz + 0.2, 0.1, 0.45, 0.14, era.pal.corpse[1] || era.pal.corpse[0], { rz: 0.5 });
      pushProp(cx - 0.16, gy + 0.14, cz - 0.2, 0.1, 0.45, 0.14, era.pal.corpse[1] || era.pal.corpse[0], { rz: -0.45 });
    } else if (t === T.TRAP) {
      pushProp(cx, gy + 0.015, cz, 0.52, 0.03, 0.52, era.pal.trap ? era.pal.trap[0] : '#8a6a44', {});
      pushProp(cx, gy + 0.07, cz, 0.46, 0.05, 0.08, '#b8b8b8', {});
      pushProp(cx + 0.16, gy + 0.06, cz + 0.14, 0.1, 0.08, 0.1, '#6a6a70', {});
      pushProp(cx - 0.05, gy + 0.05, cz - 0.08, 0.09, 0.06, 0.09, '#d84a3a', {});
    } else if (t === T.POISON) {
      pushProp(cx, gy + 0.012, cz, 0.34, 0.03, 0.3, era.pal.poison ? era.pal.poison[0] : '#c8483c', {});
      pushProp(cx - 0.1, gy + 0.05, cz + 0.03, 0.09, 0.07, 0.09, era.pal.poison ? era.pal.poison[1] || era.pal.poison[0] : '#d84a3a', {});
      pushProp(cx + 0.09, gy + 0.05, cz - 0.08, 0.08, 0.06, 0.08, era.pal.poison ? era.pal.poison[0] : '#d84a3a', {});
    } else if (t === T.NEST && nest && nest.alive && nest.tx === x && nest.ty === y) {
      const lv = nest.level || 1;
      pushProp(cx, gy + 0.02, cz, 0.8, 0.04, 0.78, '#1e1710', {});
      for (let k = 0; k < 5; k++) {
        const ang = k * 1.256 + lv;
        pushProp(cx + Math.cos(ang) * 0.28, gy + 0.05, cz + Math.sin(ang) * 0.28, 0.16, 0.1, 0.14, k % 2 ? '#6a5236' : '#7a603e', { ry: ang });
      }
      pushProp(cx - 0.26, gy + 0.09, cz - 0.2, 0.14, 0.16, 0.13, '#5a4630', { ry: 0.6 });
      pushProp(cx + 0.26, gy + 0.09, cz + 0.18, 0.13, 0.15, 0.12, '#5a4630', { ry: -0.4 });
      if (lv >= 2) { // 藏粮
        for (let k = 0; k < Math.min(6, nest.store | 0); k++) {
          pushProp(cx - 0.24 + (k % 3) * 0.22, gy + 0.16 + Math.floor(k / 3) * 0.1, cz + 0.28, 0.13, 0.08, 0.13, k % 2 ? '#c8a850' : '#e0bc55', { ry: k });
        }
      }
      if (lv >= 3) { // 亮物堆
        const hoardArr = (typeof hoard !== 'undefined') ? hoard : [];
        for (let k = 0; k < Math.min(8, hoardArr.length); k++) {
          pushProp(cx + 0.26 + Math.cos(k * 2.1) * 0.16, gy + 0.1 + (k % 2) * 0.05, cz - 0.24 + Math.sin(k * 2.1) * 0.16, 0.07, 0.07, 0.07, ['#e8e0b0', '#d8b04a', '#b8c8d8', '#e0a080'][k % 4], { ry: k });
        }
      }
    } else if (t === T.FIRE) {
      // 柴堆（火焰由粒子系统绘制，地面已被烧黑）
      pushProp(cx - 0.12, gy + 0.1, cz + 0.06, 0.56, 0.1, 0.14, '#2e1d10', { ry: 0.5 });
      pushProp(cx + 0.1, gy + 0.17, cz - 0.07, 0.46, 0.09, 0.12, '#3a2414', { ry: -0.7 });
      pushProp(cx + 0.04, gy + 0.24, cz + 0.12, 0.3, 0.07, 0.1, '#4a2c18', { ry: 1.1 });
    } else if (t === T.PIPE) {
      if ((x * 3 + y * 7) % 3 === 0) {
        pushCyl(cx, gy + 0.12, cz, 0.24, 0.24, era.pal.pipe[0], {});
        pushProp(cx, gy + 0.25, cz, 0.42, 0.04, 0.42, era.pal.pipe[0], {});
      }
    } else if (t === T.TREE) {
      const trunk = era.pal.trunk || ['#6a4a28'];
      const leaf = era.pal.leaf || ['#5a8a3a'];
      const th = 2.1;
      pushBark(cx, gy + th * 0.42, cz, 0.15, th * 0.84, trunk[(x + y) % trunk.length], {});
      pushBark(cx - 0.05, gy + th * 0.68, cz + 0.03, 0.075, 0.8, trunk[0], { rz: 0.3 });
      pushBark(cx + 0.06, gy + th * 0.66, cz - 0.04, 0.06, 0.7, trunk[0], { rz: -0.34 });
      const lc = leaf[(x * 3 + y) % leaf.length];
      for (let k = 0; k < 8; k++) {
        const ang = k * 2.39 + x * 0.7;
        const rr = 0.3 + (k % 3) * 0.14;
        pushLeaf(cx + Math.cos(ang) * rr, gy + th * 0.72 + (k % 4) * 0.2, cz + Math.sin(ang) * rr,
          0.34 + (k % 3) * 0.1, k % 2 ? lc : leaf[(k + 1) % leaf.length]);
      }
      pushLeaf(cx, gy + th * 0.96, cz, 0.62, leaf[(x + 1) % leaf.length]);
      pushLeaf(cx - 0.22, gy + th * 0.86, cz + 0.2, 0.44, lc);
    } else if (t === T.PADDY) {
      if ((x * 73 + y * 151) % 2 === 0) {
        for (let k = 0; k < 3; k++) {
          const ox = ((x * 5 + k * 3) % 3 - 1) * 0.24, oz = ((y * 9 + k) % 3 - 1) * 0.24;
          pushProp(cx + ox, gy + 0.13, cz + oz, 0.05, 0.34, 0.05, k === 0 ? '#5a9a44' : '#4f8a3c', { rz: (k - 1) * 0.2 });
        }
      }
    } else if (t === T.RUBBLE) {
      if ((x * 73 + y * 151) % 2 === 0) {
        pushProp(cx - 0.15, gy + 0.08, cz + 0.12, 0.26, 0.16, 0.22, era.pal.rubble[0], { ry: x });
        pushProp(cx + 0.18, gy + 0.06, cz - 0.1, 0.18, 0.12, 0.16, era.pal.rubble[1] || era.pal.rubble[0], { ry: y });
      }
    } else if (t === T.DIRT) {
      if ((x * 73 + y * 151) % 3 === 0) pushProp(cx - 0.16, gy + 0.04, cz + 0.16, 0.3, 0.08, 0.26, era.pal.dirt[1] || era.pal.dirt[0], {});
    } else if (t === T.GROUND) {
      const h = (x * 73 + y * 151) % 13;
      if (h < 3) {
        const lf = era.pal.leaf || ['#6a8a4a'];
        for (let k = 0; k < 3; k++) {
          pushProp(cx + (k - 1) * 0.1, gy + 0.1 + k * 0.01, cz + (k % 2 ? 0.08 : -0.06), 0.045, 0.18, 0.045, lf[k % lf.length], { rz: (k - 1) * 0.25 });
        }
      } else if (h === 5) {
        pushProp(cx + 0.26, gy + 0.07, cz + 0.18, 0.14, 0.1, 0.14, era.pal.rubble[0], { ry: x });
      }
    }
  }
}

/* ---------- 装饰物 ---------- */
