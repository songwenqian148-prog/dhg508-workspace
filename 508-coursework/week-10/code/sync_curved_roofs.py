"""Append 举折/起翘 notes."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "举折与起翘" in t:
        print("doc already has curve")
        return
    add = """

---

# 追加：举折与起翘（2026-11-02）

上一版屋顶是"一块斜板 + 一层瓦垄"。这一版把屋面改成**两折曲线**：

- 檐口 `y=0.24`，向外挑 0.28，并且**略高于墙顶**——这就是起翘；
- 中段 `y=rise*0.54`，脊 `y=rise`；
- 檐口坡度缓、靠近脊的坡度陡，形成**举折**的凹曲线；
- 每一折各自铺瓦垄，瓦垄跟着折角转（坡面沿 X 的屋顶要把瓦绕 Z 转，`pushTile` 加了 `rz`）。

瓦垄间距从 0.22 收到 0.14，一根挨一根，瓦缝下的屋面板压暗（`shade()`），
不再从缝里露出亮色；封檐板与椽子跟着最外一折的角度走。

![举折与起翘](../generated/roofs.png)

## 成本

| | 平屋顶 | 举折 + 起翘 |
| --- | --- | --- |
| draw calls | 90 | **60**（同屏） |
| triangles | 114k | **121k** |

draw calls 的差异主要来自视锥——测试机位的朝向不同，不代表变少了。

## 还是不像的地方

- 瓦垄仍是"半圆筒"，没有做**板瓦 + 筒瓦**交替；近看像一排气筒。
- 起翘只做了"檐口整体抬高"，没有做**四角起翘**（翼角），所以侧面看还是平直的一条。
- 没有瓦当、滴水、脊兽。
- 屋面没有"举架"的分段数（真实是三五举），这里只有两折。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "举折" in t:
        print("journal already has curve")
        return
    entry = """

---

## 2026-11-02 · 举折与起翘

**做的：** 屋面改成两折曲线：檐口抬高 0.24 并外挑 0.28（起翘），中段 rise*0.54，脊 rise；
瓦垄分两段跟着折角铺，间距 0.22→0.14；瓦缝下的板压暗；封檐板与椽子跟着最外一折。

**踩的坑：** `pushTile` 只会绕 X 转，坡面沿 X 的屋顶瓦垄角度是错的；补了 `rz` 参数。

**实测：** 121k 三角形；31 项单元测试全过；六纪元 0 异常。

**我的思考：** 两折已经能让屋顶"看得出是屋顶"，但四角起翘才是中式屋顶的签名——那个得单独做翼角。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
