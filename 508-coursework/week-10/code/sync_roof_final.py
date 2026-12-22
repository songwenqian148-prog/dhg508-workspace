"""Append the final roof pass notes."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "板瓦 + 筒瓦" in t:
        print("doc already has tile types")
        return
    add = """

---

# 追加：板瓦 + 筒瓦、瓦当、翼角、脊兽（2026-11-02）

屋顶的最后几样：

1. **板瓦 + 筒瓦交替**：筒瓦（半圆）每隔一根一条，中间填板瓦（薄平条）。
   两种瓦用同一张瓦贴图与法线，板瓦另建 `panMesh`，只多 1 个 draw call。
2. **瓦当**：檐口每根筒瓦的端头加一个短圆头，正对檐外。
3. **翼角**：四角各两段小瓦板，向内收、向外挑，做出一点起翘的剪影。
4. **脊兽**：脊两端各一个小方块，向内倾，只做剪影（约 0.26 高）。

![瓦垄与翼角](../generated/roofs.png)

## 成本

| | 上一版 | 这一版 |
| --- | --- | --- |
| draw calls | 60 | 63 |
| triangles | 121k | **134k** |

## 教训

- 板瓦第一版放在屋面内部（y 低于屋面板顶），整片看不见；抬到 +0.06 才露出来。
- 翼角第一版抬到比脊还高，远看像屋顶长了角；改成两段、抬高 0.10，才像屋角。
- 瓦当只有"每根筒瓦的端头"才对，之前按列加在任意位置，会歪。

## 还是不像的地方

- 板瓦是薄条，不是真正的凹板瓦；近看仍是一根根管子夹一条平板。
- 翼角只是"两段小瓦板"，不是真正的**翼角起翘**（没有仔角梁、没有套兽）。
- 脊兽是方块剪影，不是鸱吻。
- 屋面只有两折，真实举架有三五举之分。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "板瓦 + 筒瓦" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 板瓦、瓦当、翼角、脊兽

**做的：** 筒瓦与板瓦交替（板瓦独立 panMesh，同材质）；檐口每根筒瓦加瓦当；四角两段小瓦板做起翘剪影；脊两端加脊兽。

**踩的坑：** 板瓦第一版放在屋面板内部，整片看不见；翼角第一版抬得比脊还高，像屋顶长角。

**实测：** 63 draw calls / 134k 三角形；35 项单元测试全过；六纪元 0 异常。

**我的思考：** 屋顶从"两块板"做到"有瓦、有檐、有角"，观感提升最大的是瓦垄，其次才是起翘——因为瓦垄改变了整片屋面的明暗节奏。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
