"""Document the advanced-geometry pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    if p.exists():
        print("already exists")
        return
    p.write_text("""# 更高级的一套建模（2026-11-02）

## 为什么不是"换一套模型"

真换一套，最直接的做法是导入 GLTF 资产（Poly Haven / Quaternius 之类）。
这个项目不能这么做，理由有三条：

1. **单文件交付**：游戏要能双击打开、也要能塞进一个 1 MB 的 HTML；外挂 `.glb` 会让离线包散架；
2. **题材不匹配**：现成资产里几乎没有中国宋元明清的市井建筑，硬套会更假；
3. **成本**：换引擎或换资产管线，等于把六段纪年重做一遍。

所以走的是**程序化建模升级**：不换引擎，换几何与材质。

## 这一轮加的三样

### 1. 车削（Lathe）—— 罐、缸、盆

原来所有容器都是圆柱。现在用 `LatheGeometry` 按剖面旋转：

- 鼓腹、收口、翻沿；罐子有颈有沿，缸有厚口；
- 单位高度、半径 0.5，实例缩放即可复用；
- 独立 `jarMesh`（InstancedMesh），16 个罐只多 1 个 draw call。

### 2. 圆角方块 —— 木箱、柜台

`boxySphereGeo()` 把球面投影到超椭球（`|x|^8+|y|^8+|z|^8=1`），
得到"边角是圆的方块"。木箱、柜台不再是尖角积木，`crateMesh` 独立实例化。

### 3. 法线贴图 —— 地面、墙、瓦、木头、陶

`normalFromCanvas()` 用 Sobel 从已有画布生成法线图：

| 材质 | 法线强度 |
| --- | --- |
| 地面 | 1.2 |
| 砖墙 | 2.2 |
| 屋瓦 | 2.0 |
| 木板 | 1.6 |
| 陶罐 | 1.4 |

火光照上去，砖缝、木纹、瓦楞有凹凸，不再是一张平贴图。

![罐、圆角木箱与摊位](../generated/geo-advanced.png)

## 踩的坑（第二次同样的坑）

罐子第一版渲染成**纯黑**——和麻袋一样：`matStd()` 默认 `vertexColors: true`，
而 `LatheGeometry` 没有顶点色属性，着色器把顶点色当成 0。
改成专用材质 `vertexColors: false` 后正常，实例颜色仍然生效。

## 成本

| | 上一版 | 这一版 |
| --- | --- | --- |
| draw calls | 70 | **77** |
| triangles | 84k | **96k** |
| 贴图 | 19 | 21 |

多出的 7 个 draw call 里，2 个是罐与箱，其余是法线贴图变体。
低帧率降级现在会**同时关阴影、降分辨率、去法线**。

## 还没做的（下一步真正能"更高级"的）

- **屋顶**：现在的屋顶是两块斜板；真正的中式屋顶需要瓦垄、檐口、脊兽、椽子，这是最大的一处"假"。
- **窗棂**：窗户仍是发光方块 + 木框，没有棂条。
- **人物**：仍是低模拼装，没有骨骼与布料。
- **贴图分辨率**：128–256，近看会糊；法线是从这些低分辨率图生成的，放大同样糊。
""", encoding="utf-8", newline="")
    print("advanced-geometry.md written")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "车削" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 更高级的建模：车削、圆角、法线

**问题 / 想法：** 想换一套更真实更高级的建模。真换资产不现实（单文件、题材、成本），于是升级程序化几何与材质。

**做的：**
1. `jarGeo()` 车削罐/缸（鼓腹、收口、翻沿），独立 `jarMesh`；
2. `boxySphereGeo()` 圆角方块，木箱改 `crateMesh`；
3. `normalFromCanvas()` 用 Sobel 生成法线图，地面/墙/瓦/木/陶都加上；低帧率时自动去掉法线。

**踩的坑：** 罐子第一版全黑——和麻袋同一个坑：`matStd()` 的 `vertexColors: true` 遇上没有顶点色的几何。

**实测：** 76→77 draw calls，84k→96k 三角形；六纪元 0 异常；24 项单元测试 + 4 项浏览器测试全过。

**我的思考：** "高级"不一定是换资产，也可以是换几何生成方式。车削一个罐子只花 20 行代码，但它比十个方块更像容器。

**下一步：** 屋顶（瓦垄、檐口、椽子）是现在最假的一处。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "advanced-geometry.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/performance.md](research/performance.md) |"
    add = "| [research/advanced-geometry.md](research/advanced-geometry.md) | 车削罐、圆角箱、法线贴图：这一轮的建模升级 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


if __name__ == "__main__":
    doc()
    journal()
    readme()
