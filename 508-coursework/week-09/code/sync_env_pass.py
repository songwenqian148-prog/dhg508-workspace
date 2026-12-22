"""Document the environment bump-map pass and append a journal entry."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def graphics() -> None:
    p = ROOT / "research" / "graphics-pass.md"
    t = p.read_text(encoding="utf-8")
    if "环境提一档" in t:
        print("graphics note already has it")
        return
    add = """

---

# 追加：环境提一档（与火对齐）

火变细之后，墙和地显得"平"。补法不是重画贴图，而是**从已有贴图派生凹凸**：

- `textures.js`：各向异性 4 → 8，斜看地面/墙面时不再糊成一片。
- `materials.js`：新增 `bumpFrom()` / `withBump()`——把同一张程序化贴图转成灰度、拉一次对比度，直接当 `bumpMap` 用。
- 贴到四种材质上：地面 `0.55`、砖墙 `0.9`、屋顶 `0.75`、木板 `0.45`。

效果：火光扫过时，砖缝、瓦楞、木纹与地面砾石会有真实的明暗起伏，而不是一层贴纸；白天场景里阴影边缘也更干净。

![白天的巷子](../generated/env-market.png)

代价：每个材质多一张同尺寸灰度图（256² 约 0.26 MB），生成时间在启动时约几十毫秒；没有新增网络或美术资源。

还没做：法线贴图（bump 只有高度，没有方向）、环境光遮蔽（AO 需要烘或屏幕空间）、贴图分辨率提升（256 → 512 会让启动生成时间翻倍，收益在这台机器上不明显）。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("graphics note appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "环境提一档" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-01 · 环境提一档，然后跑第九周自检

**问题 / 想法：** 火改细之后，墙和地显得平。不想重画贴图，就用已画好的程序化贴图派生凹凸。

**做的：** `textures.js` 各向异性 4→8；`materials.js` 新增 `bumpFrom()/withBump()`，把同一张贴图转灰度拉对比度当 `bumpMap`，挂到地面 0.55、砖墙 0.9、屋顶 0.75、木板 0.45。代价是每材质多一张 256² 灰度图，启动时几十毫秒。

**测试：** 写了 `code/check_week9.mjs`，一次跑完第九周的自检——

- 文件与截图 17 项
- Markdown 内部链接 19 条（全通）
- 书目结构：6 节、三件核心文献带页码、4 条标 `通读`
- deck 与大纲里三件文献都出现
- deck.html 在无头 Chrome 里加载：12 页、页码 `1 / 12`
- 游戏启动：`__rat` 可用；强制 `plague=31` 后 `unseen` 触发 2 条
- 无页面异常

结果 **29 通过 / 0 失败**。

**我的思考：** 把"交付物是否齐、链接是否断、deck 是否能开、游戏是否还能跑"做成一条命令，比每次肉眼检查可靠。这个脚本以后每周都能加几条。

**下一步：** 若继续提环境，下一步是法线贴图或 AO；但那会开始吃帧率，需要先做性能基准。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    graphics()
    journal()
