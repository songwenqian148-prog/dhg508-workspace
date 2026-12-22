'use strict';
/* =========================================================================
   陋巷纪年 · core/scene-props —— 布景接口与城墙、城门、铁路、塔楼
   ========================================================================= */
function addProp(type, x, y, rot, scale, id) {
  propScenes.push({ type: type, x: x, y: y, rot: rot || 0, scale: scale || 1, id: id || null });
}
function clearSceneProps() { propScenes.length = 0; }
function buildDecorProps(era) {
  const gy = GROUND_Y;
  for (const s of propScenes) {
    const def = PROP_LIB[s.type];
    if (!def) continue;
    def(s.x + 0.5, s.y + 0.5, gy, s.rot || 0, s.scale || 1, era, s);
  }
}

/* ---------- 剧情布景（事件用） ---------- */
function buildSceneProps(era) {
  // 事件布景作为 propScenes 的一部分由 addProp 处理；
  // 这里放年代通用的大结构：城墙、城门、铁路、地标等
  const s = era.scene;
  if (!s) return;
  const gy = GROUND_Y;
  for (const o of s) {
    if (o.type === 'cityGate') cityGate(o.x, o.y, o.rot || 0, era);
    else if (o.type === 'railway') railway(o.x, o.y, o.len || 10, o.rot || 0, era);
    else if (o.type === 'wallRow') wallRow(o.x, o.y, o.len || 8, o.rot || 0, era);
    else if (o.type === 'tower') tower(o.x, o.y, era);
  }
}
function wallRow(x, y, len, rot, era) {
  const gy = GROUND_Y;
  for (let k = 0; k < len; k++) {
    const px = x + (rot ? 0 : k), pz = y + (rot ? k : 0);
    pushProp(px + 0.5, gy + 0.9, pz + 0.5, 0.98, 1.8, 0.98, era.pal.wall[0], {});
    pushProp(px + 0.5, gy + 1.84, pz + 0.5, 1.02, 0.1, 1.02, era.pal.wall[1] || era.pal.wall[0], {});
  }
}
function cityGate(x, y, rot, era) {
  const gy = GROUND_Y;
  for (let k = -2; k <= 2; k++) {
    const px = x + (rot ? 0 : k), pz = y + (rot ? k : 0);
    if (k === 0) {
      pushProp(px + 0.5, gy + 1.6, pz + 0.5, 1.0, 3.2, 1.0, era.pal.wall[0], {});
      pushProp(px + 0.5, gy + 3.25, pz + 0.5, 1.2, 0.2, 1.2, era.pal.wall[1] || era.pal.wall[0], {});
    } else {
      pushProp(px + 0.5, gy + 1.0, pz + 0.5, 1.0, 2.0, 1.0, era.pal.wall[1] || era.pal.wall[0], {});
      if (Math.abs(k) === 2) pushProp(px + 0.5, gy + 2.1, pz + 0.5, 1.1, 0.22, 1.1, era.pal.wall[0], {});
    }
  }
  pushProp(x + 0.5, gy + 2.9, y + 0.5, 3.2, 0.16, 0.16, era.pal.wood[0], {});
}
function railway(x, y, len, rot, era) {
  const gy = GROUND_Y;
  for (let k = 0; k < len; k++) {
    const px = x + (rot ? 0 : k), pz = y + (rot ? k : 0);
    pushProp(px + 0.5, gy + 0.03, pz + 0.5, 0.9, 0.06, 0.9, '#4a4642', {});
    pushProp(px + (rot ? 0.26 : 0.5), gy + 0.09, pz + (rot ? 0.5 : 0.26), rot ? 0.08 : 0.9, 0.06, rot ? 0.9 : 0.08, '#8a8a8e', {});
    pushProp(px + (rot ? -0.26 : 0.5), gy + 0.09, pz + (rot ? 0.5 : -0.26), rot ? 0.08 : 0.9, 0.06, rot ? 0.9 : 0.08, '#8a8a8e', {});
  }
}
function tower(x, y, era) {
  const gy = GROUND_Y;
  for (let k = 1; k <= 3; k++) {
    pushProp(x + 0.5, gy + k * 0.55, y + 0.5, 0.9 - k * 0.12, 0.55, 0.9 - k * 0.12, era.pal.wood[k % era.pal.wood.length], {});
  }
  pushProp(x + 0.5, gy + 1.78, y + 0.5, 0.36, 0.5, 0.36, era.pal.wood[0], {});
  pushCyl(x + 0.5, gy + 2.15, y + 0.5, 0.3, 0.26, era.pal.roof ? era.pal.roof[0] : '#8a4a2e', {});
}

/* ---------- 房屋 / 屋顶 ---------- */
