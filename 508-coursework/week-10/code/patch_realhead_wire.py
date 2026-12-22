"""Attach a scanned head (GLB) to named NPCs; crowd keeps procedural heads."""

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


# 1) 构建器接受 opts，并在 skipHead 时省掉程序化的头/脸/发/帽
patch("js/models/skinned-human.js",
      "function buildSkinnedHuman(kind, scale, cfgExtra) {",
      "function buildSkinnedHuman(kind, scale, cfgExtra, opts) {\n  const skipHead = !!(opts && opts.skipHead);", "opts")
patch("js/models/skinned-human.js",
      "  // 脖子与头\n",
      "  // 脖子与头（真头部模型时跳过）\n  if (!skipHead) {\n", "open skipHead")
patch("js/models/skinned-human.js",
      "  // 手持物\n",
      "  }\n  // 手持物\n", "close skipHead")

# 2) 包装器把 opts 传下去
patch("js/models/skinned-human.js",
      "function buildHuman(kind, scale, cfgExtra) {",
      "function buildHuman(kind, scale, cfgExtra, opts) {", "wrapper sig")
patch("js/models/skinned-human.js",
      "      return buildSkinnedHuman(kind, scale, cfgExtra);",
      "      return buildSkinnedHuman(kind, scale, cfgExtra, opts);", "wrapper call")

# 3) 名字角色：不建程序化头，改成挂真头
patch("js/game/companion.js",
      "  const rig = buildHuman(def.kind || 'stampede', 1);",
      """  const rig = buildHuman(def.kind || 'stampede', 1, {}, { skipHead: true });
  if (typeof attachRealHead === 'function') attachRealHead(rig, rig.cfg);""", "companion head")
patch("js/game/companion.js",
      "  const rig = buildHuman(def.kind || 'civil', 1);",
      """  const rig = buildHuman(def.kind || 'civil', 1, {}, { skipHead: true });
  if (typeof attachRealHead === 'function') attachRealHead(rig, rig.cfg);""", "highborn head")

# 4) 加载脚本
patch("index.html",
      '<script src="js/lib/gltfloader.js"></script>',
      '<script src="js/lib/gltfloader.js"></script>', "loader tag exists?")
patch("index.html",
      '<script src="js/models/skinned-human.js"></script>',
      '<script src="js/models/head-asset.js"></script>\n<script src="js/models/real-head.js"></script>\n<script src="js/models/skinned-human.js"></script>', "script tags")

print("done")
