'use strict';
/* =========================================================================
   陋巷纪年 · core/prop-lib —— 年代道具库（摊位、灯笼、棺材、高炉、快递柜…）
   ========================================================================= */
const PROP_LIB = {
  /* ---- 通用 ---- */
  barrel: function (px, pz, gy, rot, s, era) {
    const c = '#6a5030';
    pushJar(px, gy + 0.4 * s, pz, 0.3 * s, 0.8 * s, c, {});
    pushCyl(px, gy + 0.8 * s, pz, 0.3 * s, 0.06 * s, '#7a5c38', {});
    pushProp(px, gy + 0.22 * s, pz, 0.58 * s, 0.05 * s, 0.58 * s, '#4a3a24', {});
  },
  jar: function (px, pz, gy, rot, s) {
    pushJar(px, gy + 0.28 * s, pz, 0.28 * s, 0.56 * s, '#8a7452', {});
    pushCyl(px, gy + 0.54 * s, pz, 0.19 * s, 0.12 * s, '#9a8460', {});
  },
  crate: function (px, pz, gy, rot, s, era) {
    pushProp(px, gy + 0.3 * s, pz, 0.62 * s, 0.6 * s, 0.62 * s, '#7a5c38', { ry: rot });
    pushProp(px, gy + 0.61 * s, pz, 0.66 * s, 0.05 * s, 0.66 * s, '#8a6a42', { ry: rot });
  },
  fencePost: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.42 * s, pz, 0.1 * s, 0.84 * s, 0.1 * s, '#6a5236', { ry: rot });
    pushProp(px, gy + 0.66 * s, pz, 0.9 * s, 0.06 * s, 0.05 * s, '#7a5c3a', { ry: rot });
    pushProp(px, gy + 0.4 * s, pz, 0.9 * s, 0.06 * s, 0.05 * s, '#7a5c3a', { ry: rot });
  },
  haystack: function (px, pz, gy, rot, s) {
    pushJar(px, gy + 0.4 * s, pz, 0.46 * s, 0.8 * s, '#a8945c', {});
    pushCyl(px, gy + 0.84 * s, pz, 0.34 * s, 0.2 * s, '#b8a468', {});
  },
  bench: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.36 * s, pz, 1.2 * s, 0.07 * s, 0.34 * s, '#6a4f30', { ry: rot });
    pushProp(px - 0.45 * s, gy + 0.18 * s, pz, 0.08 * s, 0.36 * s, 0.08 * s, '#5a4228', { ry: rot });
    pushProp(px + 0.45 * s, gy + 0.18 * s, pz, 0.08 * s, 0.36 * s, 0.08 * s, '#5a4228', { ry: rot });
  },
  cart: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.36 * s, pz, 1.05 * s, 0.16 * s, 0.6 * s, '#7a5a36', { ry: rot });
    pushCyl(px - 0.1 * s, gy + 0.28 * s, pz + 0.38 * s, 0.28 * s, 0.08 * s, '#5a4228', { rx: 1.57 });
    pushCyl(px - 0.1 * s, gy + 0.28 * s, pz - 0.38 * s, 0.28 * s, 0.08 * s, '#5a4228', { rx: 1.57 });
    pushProp(px + 0.55 * s, gy + 0.5 * s, pz, 0.5 * s, 0.05 * s, 0.05 * s, '#6a4f30', { ry: rot });
  },
  well: function (px, pz, gy, rot, s) {
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      pushProp(px + Math.cos(a) * 0.42 * s, gy + 0.18 * s, pz + Math.sin(a) * 0.42 * s, 0.22 * s, 0.36 * s, 0.22 * s, '#7a7068', { ry: a });
    }
    pushProp(px, gy + 1.0 * s, pz, 0.06 * s, 0.06 * s, 0.9 * s, '#5a4a32', {});
    pushCyl(px, gy + 0.98 * s, pz, 0.12 * s, 0.1 * s, '#4a3a28', {});
  },
  lantern: function (px, pz, gy, rot, s, era) {
    pushProp(px, gy + 0.9 * s, pz, 0.06 * s, 1.8 * s, 0.06 * s, '#4a3626', {});
    pushProp(px, gy + 1.78 * s, pz, 0.5 * s, 0.05 * s, 0.06 * s, '#4a3626', {});
    pushGlow(px + 0.2 * s, gy + 1.62 * s, pz, 0.24 * s, 0.34 * s, 0.24 * s, '#ff9a3c', { torch: true });
  },
  lampPost: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.3 * s, pz, 0.1 * s, 2.6 * s, 0.1 * s, '#3a4048', {});
    pushProp(px, gy + 2.58 * s, pz, 0.42 * s, 0.12 * s, 0.2 * s, '#4a5058', {});
    pushGlow(px, gy + 2.44 * s, pz, 0.3 * s, 0.14 * s, 0.22 * s, '#cfe0ff', {});
  },
  stall: function (px, pz, gy, rot, s, era) {
    const cloth = (era.pal.cloth && era.pal.cloth[0]) || '#a84038';
    const cloth2 = (era.pal.cloth && era.pal.cloth[1]) || '#8a3430';
    const wood = '#94714a', wood2 = '#6a4c30';
    pushProp(px, gy + 0.34 * s, pz, 1.3 * s, 0.68 * s, 0.7 * s, wood2, { ry: rot });
    pushProp(px, gy + 0.7 * s, pz, 1.38 * s, 0.07 * s, 0.78 * s, wood, { ry: rot });
    for (const c of [[-0.6, -0.34], [0.6, -0.34], [-0.6, 0.34], [0.6, 0.34]]) {
      pushProp(px + c[0] * s, gy + 0.72 * s, pz + c[1] * s, 0.07 * s, 1.44 * s, 0.07 * s, wood2, { ry: rot });
    }
    pushProp(px, gy + 1.42 * s, pz, 1.5 * s, 0.05 * s, 1.05 * s, cloth, { ry: rot, rx: 0.14 });
    pushProp(px, gy + 1.28 * s, pz + 0.5 * s, 1.5 * s, 0.22 * s, 0.04 * s, cloth2, { ry: rot });
    pushProp(px, gy + 1.3 * s, pz, 0.06 * s, 0.16 * s, 1.05 * s, '#e8d8a8', { ry: rot });
    pushProp(px - 0.42 * s, gy + 0.78 * s, pz, 0.26 * s, 0.14 * s, 0.26 * s, '#d8b04a', { ry: rot });
    pushProp(px - 0.1 * s, gy + 0.78 * s, pz + 0.05 * s, 0.22 * s, 0.12 * s, 0.22 * s, '#c8a850', { ry: rot });
    pushProp(px + 0.34 * s, gy + 0.8 * s, pz - 0.04 * s, 0.2 * s, 0.16 * s, 0.2 * s, '#8a9a5a', { ry: rot });
    pushGlow(px, gy + 1.18 * s, pz, 0.16 * s, 0.2 * s, 0.16 * s, '#ffcf7a', { torch: true });
  },
  bannerStick: function (px, pz, gy, rot, s, era) {
    pushProp(px, gy + 1.1 * s, pz, 0.06 * s, 2.2 * s, 0.06 * s, '#4a3a26', {});
    pushProp(px + 0.24 * s, gy + 1.5 * s, pz, 0.4 * s, 1.3 * s, 0.03 * s, era.pal.cloth ? era.pal.cloth[0] : '#b85040', { ry: rot });
    pushProp(px + 0.24 * s, gy + 1.86 * s, pz, 0.42 * s, 0.1 * s, 0.04 * s, '#f0dba8', { ry: rot });
  },
  drum: function (px, pz, gy, rot, s) {
    pushJar(px, gy + 0.34 * s, pz, 0.36 * s, 0.6 * s, '#a05038', {});
    pushCyl(px, gy + 0.66 * s, pz, 0.36 * s, 0.05 * s, '#d8c8a0', {});
  },
  /* ---- 古代 ---- */
  paifang: function (px, pz, gy, rot, s, era) {
    const c = era.pal.wood[0];
    pushProp(px - 0.9 * s, gy + 1.3 * s, pz, 0.16 * s, 2.6 * s, 0.16 * s, c, {});
    pushProp(px + 0.9 * s, gy + 1.3 * s, pz, 0.16 * s, 2.6 * s, 0.16 * s, c, {});
    pushProp(px, gy + 2.36 * s, pz, 2.1 * s, 0.18 * s, 0.2 * s, era.pal.wood[1] || c, {});
    pushProp(px, gy + 2.6 * s, pz, 1.7 * s, 0.14 * s, 0.24 * s, era.pal.roof ? era.pal.roof[0] : '#8a4a2e', {});
    pushProp(px, gy + 2.2 * s, pz, 1.2 * s, 0.3 * s, 0.05 * s, '#3a2a1c', {});
  },
  coffin: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.28 * s, pz, 0.5 * s, 0.44 * s, 1.5 * s, '#5a4a3a', { ry: rot });
    pushProp(px, gy + 0.52 * s, pz, 0.44 * s, 0.12 * s, 1.54 * s, '#6a5a46', { ry: rot });
    pushProp(px, gy + 0.56 * s, pz, 0.06 * s, 0.04 * s, 1.4 * s, '#3a2e22', { ry: rot });
  },
  plasterCross: function (px, pz, gy, rot, s) {
    pushGlow(px, gy + 1.1 * s, pz, 0.4 * s, 0.1 * s, 0.04 * s, '#c83024', { ry: rot });
    pushGlow(px, gy + 1.1 * s, pz, 0.1 * s, 0.4 * s, 0.04 * s, '#c83024', { ry: rot });
  },
  brazier: function (px, pz, gy, rot, s) {
    pushCyl(px, gy + 0.22 * s, pz, 0.26 * s, 0.14 * s, '#4a4038', {});
    pushCyl(px, gy + 0.42 * s, pz, 0.3 * s, 0.18 * s, '#5a5048', {});
    pushGlow(px, gy + 0.62 * s, pz, 0.34 * s, 0.3 * s, 0.34 * s, '#ff8a3c', { fire: true });
  },
  spearRack: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.5 * s, pz, 1.1 * s, 0.08 * s, 0.1 * s, '#5a4228', { ry: rot });
    for (let k = -1; k <= 1; k++) {
      pushProp(px + k * 0.34 * s, gy + 0.9 * s, pz, 0.04 * s, 1.8 * s, 0.04 * s, '#6a5236', { ry: rot });
      pushProp(px + k * 0.34 * s, gy + 1.82 * s, pz, 0.07 * s, 0.2 * s, 0.03 * s, '#b8b8b8', { ry: rot });
    }
  },
  incense: function (px, pz, gy, rot, s) {
    pushJar(px, gy + 0.3 * s, pz, 0.32 * s, 0.28 * s, '#7a6040', {});
    pushCyl(px, gy + 0.45 * s, pz, 0.34 * s, 0.06 * s, '#8a7050', {});
    pushGlow(px, gy + 0.62 * s, pz, 0.06 * s, 0.16 * s, 0.06 * s, '#ff9a3c', { torch: true });
  },
  /* ---- 近代 ---- */
  telegraph: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 2.0 * s, pz, 0.12 * s, 4.0 * s, 0.12 * s, '#4a4038', {});
    pushProp(px, gy + 3.7 * s, pz, 1.2 * s, 0.07 * s, 0.07 * s, '#3a342e', {});
    for (let k = -1; k <= 1; k += 2) pushProp(px + k * 0.5 * s, gy + 3.62 * s, pz, 0.05 * s, 0.14 * s, 0.05 * s, '#8a8a90', {});
  },
  tent: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.5 * s, pz, 1.6 * s, 1.0 * s, 1.3 * s, '#c8c8c0', { ry: rot });
    pushProp(px, gy + 1.05 * s, pz, 1.7 * s, 0.1 * s, 1.4 * s, '#b8b8b0', { ry: rot });
    pushGlow(px, gy + 1.12 * s, pz, 0.4 * s, 0.14 * s, 0.06 * s, '#c83024', { ry: rot });
    pushGlow(px, gy + 1.12 * s, pz, 0.06 * s, 0.4 * s, 0.14 * s, '#c83024', { ry: rot });
  },
  stretcher: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.22 * s, pz, 0.6 * s, 0.06 * s, 1.5 * s, '#8a8070', { ry: rot });
    pushProp(px, gy + 0.3 * s, pz, 0.44 * s, 0.1 * s, 1.2 * s, '#a8a090', { ry: rot });
    for (let k = -1; k <= 1; k += 2) pushProp(px + k * 0.34 * s, gy + 0.12 * s, pz, 0.05 * s, 0.05 * s, 1.6 * s, '#5a5048', { ry: rot });
  },
  snowPile: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.12 * s, pz, 1.0 * s, 0.24 * s, 0.9 * s, '#dfe6ee', { ry: rot });
    pushProp(px + 0.1 * s, gy + 0.24 * s, pz - 0.06 * s, 0.6 * s, 0.16 * s, 0.5 * s, '#eef4fa', { ry: rot + 0.4 });
  },
  barbedWire: function (px, pz, gy, rot, s) {
    for (let k = -1; k <= 1; k += 2) pushProp(px + k * 0.45 * s, gy + 0.5 * s, pz, 0.06 * s, 1.0 * s, 0.06 * s, '#4a4038', {});
    pushProp(px, gy + 0.8 * s, pz, 0.95 * s, 0.02 * s, 0.02 * s, '#8a8078', { ry: rot });
    pushProp(px, gy + 0.5 * s, pz, 0.95 * s, 0.02 * s, 0.02 * s, '#8a8078', { ry: rot });
  },
  /* ---- 1958 ---- */
  blastFurnace: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.6 * s, pz, 1.3 * s, 1.2 * s, 1.3 * s, '#6a5a4a', { ry: rot });
    pushJar(px, gy + 1.5 * s, pz, 0.47 * s, 1.2 * s, '#7a6a56', {});
    pushCyl(px, gy + 2.15 * s, pz, 0.2 * s, 0.5 * s, '#3a342e', {});
    pushGlow(px, gy + 0.35 * s, pz, 0.4 * s, 0.3 * s, 0.2 * s, '#ff7a2a', { fire: true });
    pushGlow(px, gy + 2.3 * s, pz, 0.14 * s, 0.3 * s, 0.14 * s, '#ff9a3c', {});
  },
  sloganBoard: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.9 * s, pz, 1.8 * s, 1.0 * s, 0.1 * s, '#a83228', { ry: rot });
    pushProp(px, gy + 0.9 * s, pz + 0.02 * s, 1.4 * s, 0.12 * s, 0.06 * s, '#f0e0b0', { ry: rot });
    for (let k = -1; k <= 1; k += 2) pushProp(px + k * 0.7 * s, gy + 0.45 * s, pz, 0.1 * s, 0.9 * s, 0.1 * s, '#5a4a36', { ry: rot });
  },
  grainSack: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.24 * s, pz, 0.5 * s, 0.48 * s, 0.36 * s, '#b8a06a', { ry: rot });
    pushProp(px, gy + 0.5 * s, pz, 0.3 * s, 0.1 * s, 0.2 * s, '#c8b07a', { ry: rot });
  },
  bigWok: function (px, pz, gy, rot, s) {
    pushCyl(px, gy + 0.18 * s, pz, 0.5 * s, 0.3 * s, '#3a3a3a', {});
    pushCyl(px, gy + 0.35 * s, pz, 0.5 * s, 0.06 * s, '#5a5a5a', {});
    pushGlow(px, gy + 0.2 * s, pz, 0.3 * s, 0.1 * s, 0.3 * s, '#ff8a3c', {});
  },
  loudspeaker: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.2 * s, pz, 0.09 * s, 2.4 * s, 0.09 * s, '#4a443c', {});
    pushProp(px, gy + 2.3 * s, pz, 0.34 * s, 0.24 * s, 0.2 * s, '#6a6458', { ry: rot });
  },
  redFlag: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.1 * s, pz, 0.06 * s, 2.2 * s, 0.06 * s, '#8a7a5a', {});
    pushProp(px + 0.3 * s, gy + 1.72 * s, pz, 0.56 * s, 0.8 * s, 0.03 * s, '#b02820', { ry: rot });
  },
  /* ---- 2020 ---- */
  trashBin: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.4 * s, pz, 0.5 * s, 0.8 * s, 0.5 * s, '#3a4a3e', { ry: rot });
    pushProp(px, gy + 0.82 * s, pz, 0.54 * s, 0.06 * s, 0.54 * s, '#2e3a30', { ry: rot });
  },
  dumpster: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.5 * s, pz, 1.5 * s, 1.0 * s, 1.0 * s, '#2e4a3a', { ry: rot });
    pushProp(px, gy + 1.02 * s, pz, 1.56 * s, 0.08 * s, 1.06 * s, '#1e3628', { ry: rot });
    pushProp(px, gy + 0.5 * s, pz + 0.52 * s, 1.3 * s, 0.5 * s, 0.04 * s, '#3a5a46', { ry: rot });
  },
  deliveryBox: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.85 * s, pz, 1.4 * s, 1.7 * s, 0.8 * s, '#c87830', { ry: rot });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
      pushProp(px + (c - 1) * 0.4 * s, gy + 0.4 * s + r * 0.36 * s, pz + 0.42 * s, 0.32 * s, 0.28 * s, 0.04 * s, '#2a2a2a', { ry: rot });
    pushGlow(px + 0.55 * s, gy + 1.5 * s, pz + 0.44 * s, 0.16 * s, 0.1 * s, 0.04 * s, '#5a9aff', {});
  },
  bikeShare: function (px, pz, gy, rot, s) {
    for (let k = -1; k <= 1; k += 2) pushCyl(px + k * 0.34 * s, gy + 0.28 * s, pz, 0.26 * s, 0.05 * s, '#2a2a2a', { rx: 1.57 });
    pushProp(px, gy + 0.42 * s, pz, 0.8 * s, 0.05 * s, 0.05 * s, '#d8b020', { ry: rot });
    pushProp(px - 0.24 * s, gy + 0.58 * s, pz, 0.05 * s, 0.32 * s, 0.05 * s, '#3a3a3a', { ry: rot });
    pushProp(px + 0.34 * s, gy + 0.62 * s, pz, 0.05 * s, 0.4 * s, 0.05 * s, '#3a3a3a', { ry: rot });
    pushProp(px + 0.34 * s, gy + 0.84 * s, pz, 0.22 * s, 0.04 * s, 0.05 * s, '#2a2a2a', { ry: rot });
  },
  acUnit: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.3 * s, pz, 0.6 * s, 0.4 * s, 0.34 * s, '#b8b8b4', { ry: rot });
    pushCyl(px + 0.12 * s, gy + 1.3 * s, pz + 0.18 * s, 0.14 * s, 0.03 * s, '#6a6a68', { rx: 1.57 });
  },
  cctv: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.8 * s, pz, 0.06 * s, 0.5 * s, 0.06 * s, '#3a3a3e', {});
    pushProp(px + 0.14 * s, gy + 1.94 * s, pz, 0.22 * s, 0.12 * s, 0.12 * s, '#c8c8cc', { ry: rot });
    pushGlow(px + 0.26 * s, gy + 1.94 * s, pz, 0.04 * s, 0.04 * s, 0.04 * s, '#ff3020', {});
  },
  streetLamp: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.8 * s, pz, 0.1 * s, 3.6 * s, 0.1 * s, '#5a626a', {});
    pushProp(px + 0.4 * s, gy + 3.55 * s, pz, 0.9 * s, 0.08 * s, 0.12 * s, '#4a525a', { ry: rot });
    pushGlow(px + 0.76 * s, gy + 3.44 * s, pz, 0.3 * s, 0.1 * s, 0.2 * s, '#e8f0ff', {});
  },
  car: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.52 * s, pz, 1.9 * s, 0.5 * s, 0.9 * s, '#3a4a6a', { ry: rot });
    pushProp(px - 0.1 * s, gy + 0.9 * s, pz, 1.1 * s, 0.4 * s, 0.82 * s, '#4a5a7a', { ry: rot });
    for (let a = -1; a <= 1; a += 2) for (let b = -1; b <= 1; b += 2)
      pushCyl(px + a * 0.6 * s, gy + 0.26 * s, pz + b * 0.44 * s, 0.26 * s, 0.12 * s, '#1a1a1c', { rx: 1.57 });
    pushGlow(px + 0.94 * s, gy + 0.55 * s, pz + 0.28 * s, 0.05 * s, 0.1 * s, 0.18 * s, '#fff0c8', { ry: rot });
    pushGlow(px + 0.94 * s, gy + 0.55 * s, pz - 0.28 * s, 0.05 * s, 0.1 * s, 0.18 * s, '#fff0c8', { ry: rot });
  },
  scooter: function (px, pz, gy, rot, s) {
    for (let k = -1; k <= 1; k += 2) pushCyl(px + k * 0.3 * s, gy + 0.2 * s, pz, 0.2 * s, 0.08 * s, '#1a1a1c', { rx: 1.57 });
    pushProp(px, gy + 0.42 * s, pz, 0.6 * s, 0.16 * s, 0.26 * s, '#c84030', { ry: rot });
    pushProp(px - 0.26 * s, gy + 0.66 * s, pz, 0.06 * s, 0.56 * s, 0.06 * s, '#3a3a3a', { ry: rot });
    pushProp(px - 0.26 * s, gy + 0.92 * s, pz, 0.4 * s, 0.05 * s, 0.05 * s, '#2a2a2a', { ry: rot });
  },
  testBooth: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 0.8 * s, pz, 1.1 * s, 1.6 * s, 1.0 * s, '#e8e8e0', { ry: rot });
    pushProp(px, gy + 1.65 * s, pz, 1.2 * s, 0.12 * s, 1.1 * s, '#3a6ab0', { ry: rot });
    pushGlow(px, gy + 1.0 * s, pz + 0.52 * s, 0.5 * s, 0.24 * s, 0.04 * s, '#bfe0ff', { ry: rot });
  },
  fenceTape: function (px, pz, gy, rot, s) {
    for (let k = -1; k <= 1; k += 2) pushProp(px + k * 0.45 * s, gy + 0.45 * s, pz, 0.06 * s, 0.9 * s, 0.06 * s, '#c8c8c0', {});
    pushProp(px, gy + 0.72 * s, pz, 0.95 * s, 0.14 * s, 0.02 * s, '#e8d040', { ry: rot });
    pushProp(px, gy + 0.5 * s, pz, 0.95 * s, 0.14 * s, 0.02 * s, '#e8d040', { ry: rot });
  },
  pottedPlant: function (px, pz, gy, rot, s) {
    pushJar(px, gy + 0.16 * s, pz, 0.22 * s, 0.32 * s, '#8a6a4a', {});
    pushProp(px, gy + 0.5 * s, pz, 0.34 * s, 0.34 * s, 0.34 * s, '#3f6a32', { ry: rot });
    pushProp(px + 0.08 * s, gy + 0.64 * s, pz - 0.05 * s, 0.2 * s, 0.2 * s, 0.2 * s, '#4f7a3a', { ry: rot + 0.6 });
  },
  signboard: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.0 * s, pz, 1.2 * s, 0.6 * s, 0.08 * s, '#2a2a2e', { ry: rot });
    pushGlow(px, gy + 1.02 * s, pz + 0.05 * s, 0.9 * s, 0.36 * s, 0.02 * s, ['#ff6a4a', '#5ad8ff', '#ffd04a'][((px * 7) | 0) % 3], { ry: rot });
    pushProp(px, gy + 0.45 * s, pz, 0.1 * s, 0.9 * s, 0.1 * s, '#2a2a2e', {});
  },
  /* ---- 大型布景 ---- */
  boat: function (px, pz, gy, rot, s) {
    const wood = '#5a4630', wood2 = '#6a563c';
    pushProp(px, gy + 0.35 * s, pz, 1.4 * s, 0.5 * s, 3.6 * s, wood, { ry: rot });
    pushProp(px, gy + 0.62 * s, pz, 1.2 * s, 0.12 * s, 3.2 * s, wood2, { ry: rot });
    pushProp(px, gy + 0.72 * s, pz - 0.9 * s, 1.2 * s, 0.4 * s, 0.9 * s, '#4a3a28', { ry: rot });
    pushProp(px, gy + 2.2 * s, pz + 0.2 * s, 0.12 * s, 3.0 * s, 0.12 * s, '#4a3626', {});
    pushProp(px, gy + 2.6 * s, pz + 0.2 * s, 2.2 * s, 1.6 * s, 0.05 * s, '#c8c0a8', { ry: rot });
    pushProp(px, gy + 3.6 * s, pz + 0.2 * s, 0.06 * s, 0.9 * s, 0.06 * s, '#3a2c1e', {});
    pushCyl(px - 0.8 * s, gy + 0.55 * s, pz, 0.05 * s, 1.7 * s, '#7a6040', { rz: 0.3 });
    pushCyl(px + 0.8 * s, gy + 0.55 * s, pz, 0.05 * s, 1.7 * s, '#7a6040', { rz: -0.3 });
  },
  trainCar: function (px, pz, gy, rot, s) {
    pushProp(px, gy + 1.1 * s, pz, 2.4 * s, 2.0 * s, 3.8 * s, '#3a3e42', { ry: rot });
    pushProp(px, gy + 2.1 * s, pz, 2.2 * s, 0.16 * s, 3.6 * s, '#2a2e32', { ry: rot });
    for (let k = -1; k <= 1; k += 2) {
      for (let w = -1; w <= 1; w += 2) {
        pushGlow(px + k * 1.21 * s, gy + 1.4 * s, pz + w * 0.8 * s, 0.04 * s, 0.34 * s, 0.6 * s, '#ffd08a', { ry: rot });
      }
    }
    for (let k = -1; k <= 1; k += 2) pushCyl(px + k * 0.9 * s, gy + 0.28 * s, pz, 0.3 * s, 0.14 * s, '#1a1a1c', { rx: 1.57, rz: Math.PI / 2 });
    pushProp(px, gy + 0.2 * s, pz, 2.6 * s, 0.14 * s, 4.0 * s, '#26282a', { ry: rot });
  },
  churchCross: function (px, pz, gy, rot, s) {
    const c = '#8a8078';
    pushProp(px, gy + 3.5 * s, pz, 0.14 * s, 1.5 * s, 0.14 * s, c, {});
    pushProp(px, gy + 3.85 * s, pz, 0.7 * s, 0.14 * s, 0.14 * s, c, {});
  },
  towerBlock: function (px, pz, gy, rot, s) {
    // 现代高层住宅：不可进入，只作背景
    const wallC = ['#9a9a96', '#8e8e8a', '#a6a6a2'];
    const h = 7.4;
    for (let k = 0; k < 4; k++) {
      const w = 2.4 - k * 0.12, d = 2.2 - k * 0.1;
      pushProp(px, gy + 0.95 + k * 1.72, pz, w, 1.72, d, wallC[k % 3], { ry: rot });
      for (let wy = -1; wy <= 1; wy++) {
        for (let wx = -1; wx <= 1; wx += 2) {
          pushGlow(px + wx * (w / 2 + 0.01), gy + 0.95 + k * 1.72, pz + wy * 0.55, 0.04, 0.34, 0.42,
            ['#ffe0a0', '#bfe0ff', '#ffd08a'][(k + wy + 4) % 3], {});
        }
      }
      pushProp(px, gy + 1.82 + k * 1.72, pz, w + 0.12, 0.08, d + 0.12, '#6a6a66', {});
    }
    pushProp(px, gy + h + 0.2, pz, 1.2, 0.3, 1.0, '#5a5a56', {});
    pushProp(px, gy + h + 0.5, pz, 0.1, 0.5, 0.1, '#4a4a46', {});
  }
};

/* =========================================================================
   遮挡（进屋/被墙挡住时隐藏挡视线的东西）
   ========================================================================= */
