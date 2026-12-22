"""Fix cat proportions/skins and add named-NPC nameplates + minimap markers."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def patch(rel, old, new, label, count=1):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    p.write_text(t.replace(old, new, count), encoding="utf-8", newline="")
    print(f"  ok: {label}")


# ---------- 1) 猫：尺寸与比例 ----------
patch("js/game/entities.js", "  const key = pick(['black', 'orange', 'gray', 'white']);\n  const rig = buildCat(key, 0.95);",
      """  // 白猫少见一点；整体缩到 0.62（原来 0.95，比人还胖一圈）
  const r = Math.random();
  const key = r < 0.28 ? 'black' : r < 0.56 ? 'orange' : r < 0.88 ? 'gray' : 'white';
  const rig = buildCat(key, 0.62);""", "cat scale")

patch("js/models/cat.js",
      """  const bodyRings = [
    { z: -0.36, y: 0.36, rx: 0.10, ry: 0.09 },
    { z: -0.30, y: 0.37, rx: 0.16, ry: 0.14 },
    { z: -0.16, y: 0.38, rx: 0.19, ry: 0.165 },
    { z: 0.0, y: 0.375, rx: 0.185, ry: 0.16 },
    { z: 0.16, y: 0.37, rx: 0.165, ry: 0.15 },
    { z: 0.27, y: 0.375, rx: 0.125, ry: 0.12 }
  ];""",
      """  const bodyRings = [
    { z: -0.33, y: 0.28, rx: 0.075, ry: 0.07 },
    { z: -0.27, y: 0.29, rx: 0.12, ry: 0.105 },
    { z: -0.14, y: 0.30, rx: 0.145, ry: 0.125 },
    { z: 0.0, y: 0.295, rx: 0.14, ry: 0.12 },
    { z: 0.14, y: 0.29, rx: 0.125, ry: 0.11 },
    { z: 0.24, y: 0.295, rx: 0.095, ry: 0.09 }
  ];""", "cat body")

patch("js/models/cat.js",
      "  partSphere(root, 0.14, 0.13, 0.15, skin.side, 0, 0.36, -0.24, 0.9);\n  partSphere(root, 0.125, 0.115, 0.14, skin.side, 0, 0.35, 0.20, 0.9);\n  partSphere(root, 0.09, 0.075, 0.07, skin.belly, 0, 0.30, 0.26, 0.95);",
      "  partSphere(root, 0.105, 0.10, 0.115, skin.side, 0, 0.29, -0.22, 0.9);\n  partSphere(root, 0.095, 0.09, 0.11, skin.side, 0, 0.28, 0.18, 0.9);\n  partSphere(root, 0.068, 0.058, 0.055, skin.belly, 0, 0.245, 0.23, 0.95);", "cat shoulders")

patch("js/models/cat.js",
      "    const st = partBox(root, 0.17 - i * 0.014, 0.02, 0.05, '#26221e',\n      0, 0.505 - i * 0.012, -0.2 + i * 0.13, 0, 0, 0, 0.9);",
      "    const st = partBox(root, 0.13 - i * 0.012, 0.016, 0.04, '#26221e',\n      0, 0.395 - i * 0.01, -0.18 + i * 0.11, 0, 0, 0, 0.9);", "cat stripes")

patch("js/models/cat.js",
      "  headG.position.set(0, 0.40, 0.29);\n  root.add(headG);\n  partSphere(headG, 0.145, 0.13, 0.14, skin.side, 0, 0.02, 0, 0.9);",
      "  headG.position.set(0, 0.33, 0.25);\n  root.add(headG);\n  partSphere(headG, 0.115, 0.105, 0.11, skin.side, 0, 0.02, 0, 0.9);", "cat head")

patch("js/models/cat.js",
      "    ear.position.set(s * 0.085, 0.135, -0.01);",
      "    ear.position.set(s * 0.07, 0.11, -0.005);", "cat ears pos")
patch("js/models/cat.js",
      "    const c = mesh(gCone(), matFor(skin.ear, 0.85), 0.11, 0.16, 0.05);",
      "    const c = mesh(gCone(), matFor(skin.ear, 0.85), 0.09, 0.17, 0.045);", "cat ears size")

patch("js/models/cat.js",
      "    hip.position.set(x, 0.34, z);",
      "    hip.position.set(x, 0.255, z);", "cat hip y")
patch("js/models/cat.js",
      "    partCapsule(hip, front ? 0.042 : 0.05, front ? 0.13 : 0.12, skin.side, 0, -0.075, 0, 0, 0);",
      "    partCapsule(hip, front ? 0.036 : 0.042, front ? 0.15 : 0.14, skin.side, 0, -0.085, 0, 0, 0);", "cat upper legs")
patch("js/models/cat.js",
      "    knee.position.set(0, -0.15, front ? 0.015 : -0.01);",
      "    knee.position.set(0, -0.17, front ? 0.015 : -0.01);", "cat knee y")
patch("js/models/cat.js",
      "    partCapsule(knee, 0.03, 0.11, skin.side, 0, -0.055, 0, 0, 0);",
      "    partCapsule(knee, 0.026, 0.12, skin.side, 0, -0.06, 0, 0, 0);", "cat lower legs")

patch("js/models/cat.js",
      "  let par = root, tz = -0.35, ty = 0.38;",
      "  let par = root, tz = -0.31, ty = 0.29;", "cat tail base")
patch("js/models/cat.js",
      "    piv.position.set(0, i === 0 ? ty : 0.012, i === 0 ? tz : -0.072);\n    const r = 0.04 - i * 0.0036;",
      "    piv.position.set(0, i === 0 ? ty : 0.01, i === 0 ? tz : -0.06);\n    const r = 0.03 - i * 0.0028;", "cat tail segs")

# ---------- 2) 剧情人物名牌 ----------
(GAME / "js" / "ui" / "nameplates.js").write_text("""'use strict';
/* =========================================================================
   陋巷纪年 · ui/nameplates —— 剧情人物名牌

   「一个认得你的人」和「高处的人」是剧情关键，但玩家常常走到面前才发现。
   这里给他们挂一块常驻名牌：名字 + 身份，远处淡出；支线可接时名牌变亮。
   ========================================================================= */
let plateCompanion = null;
let plateHighborn = null;

function makePlate(color) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;transform:translate(-50%,-100%);pointer-events:none;z-index:7;' +
    'font:12px/1.5 "Songti SC",serif;letter-spacing:.08em;white-space:nowrap;text-align:center;' +
    'color:' + color + ';text-shadow:0 0 6px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9);display:none';
  document.body.appendChild(el);
  return el;
}

function plateStyle(el, name, role, dist, active) {
  if (!el) return;
  el.textContent = name + ' · ' + role;
  el.style.opacity = String(clamp(1.25 - dist / 14, 0.18, 0.95));
  el.style.color = active ? '#f6d98a' : '#cdbd9c';
  el.style.fontSize = dist < 4 ? '13px' : '11.5px';
}

function updateNameplates(dt) {
  if (!player || !camera) return;
  const proj = function (x, z, h) {
    const v = new THREE.Vector3(x, GROUND_Y + h, z).project(camera);
    if (v.z > 1) return null;
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      d: Math.hypot(x - player.x, z - player.z)
    };
  };
  if (typeof companion !== 'undefined' && companion) {
    if (!plateCompanion) plateCompanion = makePlate('#f6d98a');
    const p = proj(companion.x + 0.5, companion.z + 0.5, 2.15);
    if (!p) plateCompanion.style.display = 'none';
    else {
      plateCompanion.style.display = 'block';
      plateCompanion.style.left = p.x + 'px';
      plateCompanion.style.top = p.y + 'px';
      const active = companion.quest && companion.quest.stage === 'offer';
      plateStyle(plateCompanion, companion.name, companion.role, p.d, active);
    }
  }
  if (typeof highborn !== 'undefined' && highborn) {
    if (!plateHighborn) plateHighborn = makePlate('#cfd8c0');
    const p = proj(highborn.x + 0.5, highborn.z + 0.5, 2.3);
    if (!p) plateHighborn.style.display = 'none';
    else {
      plateHighborn.style.display = 'block';
      plateHighborn.style.left = p.x + 'px';
      plateHighborn.style.top = p.y + 'px';
      plateStyle(plateHighborn, highborn.role, highborn.title, p.d, false);
    }
  }
}
""", encoding="utf-8", newline="")
print("  ok: nameplates.js")

patch("index.html",
      '<script src="js/ui/labels.js"></script>',
      '<script src="js/ui/labels.js"></script>\n<script src="js/ui/nameplates.js"></script>', "script tag")

patch("js/game/loop.js",
      "  if (typeof updateLabels === 'function') updateLabels(dt);",
      "  if (typeof updateLabels === 'function') updateLabels(dt);\n  if (typeof updateNameplates === 'function') updateNameplates(dt);", "loop hook")

# ---------- 3) 小地图：剧情人物点 ----------
patch("js/ui/map.js",
      "    if (partner) dot(partner.x, partner.z, '#c8e8ff', 3);",
      """    if (partner) dot(partner.x, partner.z, '#c8e8ff', 3);
    if (typeof companion !== 'undefined' && companion) dot(companion.x + 0.5, companion.z + 0.5, '#ffd060', 6);
    if (typeof highborn !== 'undefined' && highborn) dot(highborn.x + 0.5, highborn.z + 0.5, '#a8d8a0', 6);""", "mini dots")

print("done")
