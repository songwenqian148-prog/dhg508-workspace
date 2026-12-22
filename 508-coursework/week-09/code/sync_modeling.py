"""Append the modelling pass to the performance note and journal."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def perfdoc() -> None:
    p = ROOT / "research" / "performance.md"
    t = p.read_text(encoding="utf-8")
    if "建模：让木头像木头" in t:
        print("perf doc already updated")
        return
    add = """

---

# 追加：建模，让木头像木头、粮食像粮食（2026-11-02）

上一轮只是"认得出"，这一轮动模型与贴图。

## 1. 木箱贴图重画

`makePlankTex()` 从"几条木纹"改成真正的箱板：4 块宽板、板缝（下缘深色 + 上缘高光）、
木节、以及四角铁钉。所有方盒（木箱、柜台、栅栏、柴堆）都吃这张贴图。

## 2. 树皮独立出来

树干原来用的是**金属贴图**（`makeMetalTex`），所以树看起来像刷了漆的管子。
新增：

- `makeBarkTex()`：竖向沟槽 + 横向裂纹；
- `pushBark()` 与独立的 `barkMesh`（InstancedMesh + `matBark`）；
- 树干与两根主枝改用 `pushBark`。

## 3. 粮袋

新增 `makeSackTex()`（粗布纹 + 缝线）与 `pushSack()`，粮堆上放 2–3 个压扁的麻袋。
麻袋用低模球 `gBlob()`（10×7 段），面数约为标准球的四分之一。

## 4. 一个坑：麻袋全黑

第一版麻袋渲染成黑色——`matStd()` 默认 `vertexColors: true`，而 `gBlob()` 没有顶点色属性，
着色器把顶点色当成了 0。改成不走顶点色的专用材质（`vertexColors: false`）后正常；
实例颜色 `setColorAt` 仍然生效。

## 5. 成本

| | 上一轮 | 这一轮 |
| --- | --- | --- |
| draw calls | 55–84 | **70** |
| triangles | 70k–78k | **84k** |

多出来的两个 draw call 是树皮与粮袋两个 InstancedMesh；三角形主要来自麻袋（已降模）。

![粮袋、木箱与摊位](../generated/props-closeup.png)

## 还没做的

- 水缸/井沿/门槛这些"容器"类物件还没有专用几何，仍是圆柱与方块。
- 贴图分辨率仍是 128–256，近看会糊。
- 没有法线贴图，只有 bump。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("perf doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "木头像木头" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 建模：木头像木头

**问题 / 想法：** 上一轮只是让人"认得出"物件，模型本身没动。要把木箱、树、粮食做得像它们自己。

**做的：**
1. 重画木箱贴图：宽板 + 板缝 + 木节 + 四角铁钉。
2. 树皮独立：`makeBarkTex()` + `pushBark()` + `barkMesh`（树干原来用的是金属贴图）。
3. 粮袋：`makeSackTex()` + `pushSack()` + 低模球 `gBlob()`，粮堆上放 2–3 个麻袋。

**踩的坑：** 麻袋第一版全黑——`matStd()` 默认 `vertexColors: true`，而低模球没有顶点色属性，
着色器把顶点色当 0。改成专用材质 `vertexColors: false` 后正常。

**实测：** draw calls 70、triangles 84k（多出的两个 InstancedMesh 是树皮与粮袋）。

**下一步：** 水缸、井沿、门槛这些容器类物件还没有专用几何；贴图分辨率仍偏低。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    perfdoc()
    journal()
