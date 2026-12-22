'use strict';
/* =========================================================================
   陋巷纪年 · ui/nameplates —— 剧情人物名牌

   「一个认得你的人」和「高处的人」是剧情关键，但玩家常常走到面前才发现。
   这里给他们挂一块常驻名牌：名字 + 身份，锚在头骨上方（不是固定高度，
   否则相机一低，名牌就跑到屏幕外），支线可接时变亮。
   ========================================================================= */
let plateCompanion = null;
let plateHighborn = null;
const PLATE_V = new THREE.Vector3();

function makePlate(color) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);pointer-events:none;z-index:13;' +
    'font:12px/1.5 "Songti SC",serif;letter-spacing:.08em;white-space:nowrap;text-align:center;' +
    'color:' + color + ';text-shadow:0 0 6px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9);' +
    'background:rgba(8,6,4,.55);border:1px solid rgba(120,96,58,.5);padding:2px 7px;display:none';
  document.body.appendChild(el);
  return el;
}

function plateText(el, name, role, dist, active) {
  if (!el) return;
  el.textContent = name + ' · ' + role;
  el.style.opacity = String(clamp(1.25 - dist / 16, 0.2, 0.95));
  el.style.color = active ? '#f6d98a' : '#cdbd9c';
  el.style.fontSize = dist < 4 ? '13px' : '11.5px';
}

/* 锚在头骨上方 0.32 米，而不是写死世界高度 */
function plateAnchor(rig, fallbackX, fallbackZ, lift) {
  if (rig && rig.head) {
    rig.head.getWorldPosition(PLATE_V);
    PLATE_V.y += (lift || 0.32);
  } else {
    PLATE_V.set(fallbackX, GROUND_Y + 1.7, fallbackZ);
  }
  const v = PLATE_V.clone().project(camera);
  if (v.z > 1) return null;
  return {
    x: (v.x * 0.5 + 0.5) * window.innerWidth,
    y: (-v.y * 0.5 + 0.5) * window.innerHeight,
    d: Math.hypot(fallbackX - player.x, fallbackZ - player.z)
  };
}

function updateNameplates() {
  if (!player || !camera) return;
  if (typeof companion !== 'undefined' && companion) {
    if (!plateCompanion) plateCompanion = makePlate('#f6d98a');
    const p = plateAnchor(companion.rig, companion.x + 0.5, companion.z + 0.5, 0.3);
    if (!p || p.y < 24) plateCompanion.style.display = 'none';
    else {
      plateCompanion.style.display = 'block';
      plateCompanion.style.left = p.x + 'px';
      plateCompanion.style.top = p.y + 'px';
      const active = companion.quest && companion.quest.stage === 'offer';
      plateText(plateCompanion, companion.name, companion.role, p.d, active);
    }
  }
  if (typeof highborn !== 'undefined' && highborn) {
    if (!plateHighborn) plateHighborn = makePlate('#cfd8c0');
    const p = plateAnchor(highborn.rig, highborn.x + 0.5, highborn.z + 0.5, 0.36);
    if (!p || p.y < 24) plateHighborn.style.display = 'none';
    else {
      plateHighborn.style.display = 'block';
      plateHighborn.style.left = p.x + 'px';
      plateHighborn.style.top = p.y + 'px';
      plateText(plateHighborn, highborn.role, highborn.title, p.d, false);
    }
  }
}
