'use strict';
/* =========================================================================
   陋巷纪年 · ui/labels —— 给身边的物件挂名字

   玩家反馈"看不出东西是什么"。低多边形场景里，粮堆、水缸、木箱、夹子
   在远处几乎一样。这里在玩家 4 格内，把可交互的格子用很小的字标出来：
   粮、水、箱、巢、夹、饵、尸、火。
   ========================================================================= */
const LABEL_NAMES = {};
LABEL_NAMES[T.FOOD] = '粮';
LABEL_NAMES[T.WATER] = '水';
LABEL_NAMES[T.CRATE] = '木箱';
LABEL_NAMES[T.NEST] = '巢';
LABEL_NAMES[T.TRAP] = '夹子';
LABEL_NAMES[T.POISON] = '毒饵';
LABEL_NAMES[T.CORPSE] = '尸';
LABEL_NAMES[T.FIRE] = '火';

let labelBox = null;
let labelEls = [];
let labelT = 0;
const labelV = new THREE.Vector3();

function labelInit() {
  if (labelBox) return;
  labelBox = document.createElement('div');
  labelBox.id = 'tileLabels';
  labelBox.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:6';
  document.body.appendChild(labelBox);
  for (let i = 0; i < 8; i++) {
    const el = document.createElement('div');
    el.className = 'tileLabel';
    el.style.cssText = 'position:absolute;transform:translate(-50%,-100%);font:11px/1 "Songti SC",serif;' +
      'color:#e8d9b0;background:rgba(14,10,7,.62);border:1px solid rgba(120,96,58,.55);' +
      'padding:2px 5px;letter-spacing:.06em;white-space:nowrap;display:none';
    labelBox.appendChild(el);
    labelEls.push(el);
  }
}

function updateLabels(dt) {
  if (!labelBox) labelInit();
  labelT -= dt;
  if (labelT > 0) return;
  labelT = 0.12;
  if (!player || !camera || state !== 'play') {
    for (const el of labelEls) el.style.display = 'none';
    return;
  }
  const px = Math.floor(player.x), pz = Math.floor(player.z);
  const found = [];
  const seen = {};
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const x = px + dx, z = pz + dy;
      if (x < 0 || z < 0 || x >= W || z >= H) continue;
      const t = map[idx(x, z)];
      const name = LABEL_NAMES[t];
      if (!name) continue;
      // 同类型只标最近的一个，避免满屏字
      const key = t;
      const d = dx * dx + dy * dy;
      if (seen[key] !== undefined && seen[key] <= d) continue;
      seen[key] = d;
      found.push({ x: x + 0.5, z: z + 0.5, d: d, name: name });
    }
  }
  found.sort(function (a, b) { return a.d - b.d; });
  const list = found.slice(0, labelEls.length);
  for (let i = 0; i < labelEls.length; i++) {
    const el = labelEls[i];
    const item = list[i];
    if (!item) { el.style.display = 'none'; continue; }
    labelV.set(item.x, GROUND_Y + 0.34, item.z).project(camera);
    if (labelV.z > 1 || labelV.z < -1) { el.style.display = 'none'; continue; }
    el.style.display = 'block';
    el.textContent = item.name;
    el.style.left = ((labelV.x * 0.5 + 0.5) * window.innerWidth) + 'px';
    el.style.top = ((-labelV.y * 0.5 + 0.5) * window.innerHeight) + 'px';
    el.style.opacity = String(clamp(1.15 - item.d / 34, 0.25, 0.95));
  }
}

