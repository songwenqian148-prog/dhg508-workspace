"""Append the roof pass to the geometry doc and journal."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "追加：屋顶" in t:
        print("doc already has roofs")
        return
    add = """

---

# 追加：屋顶（2026-11-02）

屋顶原来是两块斜板，是场景里最假的一处。这一轮把它拆成四层：

1. **瓦垄**：半圆筒瓦（`CylinderGeometry` 取半圈）沿坡面一根根铺过去，间距 0.13；
   独立 `tileMesh`（InstancedMesh），全国约 1100 根，只多 1 个 draw call。
2. **封檐板**：檐口一条木板，压住瓦口。
3. **椽子**：檐下每隔 0.52 一根，鼠的视线低，抬头就能看见。
4. **瓦当**：试过在檐口加圆头，位置总是偏，先去掉——宁可不加，也不要错位。

瓦垄不投影（屋顶本体已经投影），否则阴影 pass 多画一遍：
`tileMesh.castShadow = false`。这一条把 draw calls 从 107 压回 90。

![瓦垄与椽子](../generated/roofs.png)

## 成本

| | 加瓦垄前 | 加瓦垄后 |
| --- | --- | --- |
| draw calls | 77 | **90** |
| triangles | 96k | **114k** |

## 还是不像的地方

- 瓦垄是"半圆筒"，不是中国瓦的"板瓦 + 筒瓦"交替；远看像波纹铁皮。
- 没有举折（屋面凹曲线），没有脊兽、没有瓦当滴水。
- 檐口起翘没有做——这是中式屋顶最显眼的特征，但需要改屋面几何，不是加实例能解决的。

## 第三个同样的坑

瓦垄第一版也是**全黑**：`CylinderGeometry` 没有顶点色属性，而 `matRoof` 是 `vertexColors: true`。
这已经是第三次（麻袋、罐子、瓦垄）——`matStd()` 的默认值适合"带顶点色的世界几何"，
用在车削/圆柱/球体上就会黑。现在给这三类各自建了专用材质。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "追加：屋顶" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 屋顶：瓦垄、封檐板、椽子

**问题 / 想法：** 屋顶是两块斜板，最假。加瓦垄、封檐板、椽子。

**做的：**
1. `tileGeo()` 半圆筒瓦，独立 `tileMesh`，约 1100 根，间距 0.13；
2. 封檐板 + 椽子（用已有的 roofList 盒体，不加 draw call）；
3. 瓦垄不投影（`castShadow=false`），draw calls 107→90。

**踩的坑：** 瓦垄第一版全黑——第三次踩 `vertexColors: true` 的坑（麻袋、罐子、瓦垄），给瓦单独建了 `matTile`。

**实测：** 77→90 draw calls，96k→114k 三角形；27 项单元测试（新增 3 项屋顶）全过。

**我的思考：** 加细节容易，加"对的细节"难。瓦当加了两次都错位，最后删掉——宁可不加。

**下一步：** 举折（屋面凹曲线）与檐口起翘，这两个才是中式屋顶的辨识点。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
