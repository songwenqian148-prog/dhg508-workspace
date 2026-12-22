"""Finer faces/hands, plus a shadow-refresh cadence."""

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


# 1) 手：手指
patch("js/models/human.js",
      "    const hand = partSphere(elbow, 0.055, 0.06, 0.05, skinM, 0, -0.22, 0, 0.85);",
      """    const hand = partSphere(elbow, 0.055, 0.06, 0.05, skinM, 0, -0.22, 0, 0.85);
    // 三根手指与指节
    for (let f = 0; f < 3; f++) {
      partBox(elbow, 0.016, 0.052, 0.014, skinM, (f - 1) * 0.026, -0.268, 0.018, 0.12, 0, 0, 0.85);
      partSphere(elbow, 0.011, 0.011, 0.011, skinM, (f - 1) * 0.026, -0.243, 0.02, 0.8);
    }""", "fingers")

# 2) 脚：鞋头与脚踝
patch("js/models/human.js",
      "    const foot = partBox(knee, 0.13, 0.09, 0.26, '#2e2822', 0, -0.32, 0.05, 0, 0, 0, 0.9);",
      """    const foot = partBox(knee, 0.13, 0.09, 0.26, '#2e2822', 0, -0.32, 0.05, 0, 0, 0, 0.9);
    partBox(knee, 0.135, 0.06, 0.09, '#241f1a', 0, -0.345, 0.17, 0.15, 0, 0, 0.92);  // 鞋头
    partSphere(knee, 0.07, 0.06, 0.07, '#2e2822', 0, -0.28, 0.02, 0.9);              // 脚踝""",
      "shoes")

# 3) 脸：颧骨、眉弓、下巴、耳朵内廓
patch("js/models/human.js",
      "  // 头发 / 帽",
      """  // 颧骨、眉弓、下巴
  for (const s of [-1, 1]) {
    partSphere(headG, 0.042, 0.032, 0.03, skinM, s * 0.072, 0.042, 0.104, 0.85);
    partBox(headG, 0.062, 0.015, 0.028, skinM, s * 0.048, 0.074, 0.118, 0, 0, s * 0.14, 0.85);
    partSphere(headG, 0.02, 0.028, 0.016, '#b87e6c', s * 0.126, 0.014, -0.005, 0.9);
  }
  partSphere(headG, 0.052, 0.036, 0.032, skinM, 0, -0.108, 0.105, 0.85);
  partBox(headG, 0.05, 0.012, 0.014, '#a06a5a', 0, -0.078, 0.118, 0, 0, 0, 0.7);
  // 头发（不戴帽时有发顶与后发）
  if (!cfg.hat || cfg.hat === 'none') {
    partSphere(headG, 0.135, 0.125, 0.135, cfg.hair, 0, 0.045, -0.012, 0.92);
    partBox(headG, 0.16, 0.07, 0.07, cfg.hair, 0, -0.01, -0.115, 0.12, 0, 0, 0.92);
    partBox(headG, 0.03, 0.09, 0.03, cfg.hair, 0, -0.12, -0.13, 0.2, 0, 0, 0.9);
  }
  // 头发 / 帽""", "face details")

# 4) 阴影节流：每 3 帧刷新一次阴影贴图
patch("js/core/materials.js",
      "  renderer.shadowMap.type = THREE.PCFShadowMap;",
      """  renderer.shadowMap.type = THREE.PCFShadowMap;
  // 阴影每 3 帧刷一次：静态场景占绝大多数，省下约 2/3 的阴影 pass
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;""", "shadow cadence init")

patch("js/game/loop.js",
      "  if (typeof perfFrame === 'function') perfFrame(dt, now);",
      """  if (renderer && renderer.shadowMap) {
    shadowFrame = (shadowFrame + 1) % 3;
    if (shadowFrame === 0) renderer.shadowMap.needsUpdate = true;
  }
  if (typeof perfFrame === 'function') perfFrame(dt, now);""", "shadow cadence tick")

patch("js/game/loop.js",
      "function tick(",
      "let shadowFrame = 0;\nfunction tick(", "shadow frame counter")

print("done")
