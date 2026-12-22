"""Document the skinned-human experiment honestly."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "换建模方式" in t:
        print("doc already has it")
        return
    add = """

---

# 追加：换建模方式——骨骼 + 蒙皮（实验中，`?skin=1`）

拼装模型的天花板是关节：部件之间永远有缝，人物再多画 20 个零件也只是"更细的积木"。
这一轮真的换了管线：

## 做了什么

`js/models/skinned-human.js`：

1. **16 根骨骼**：髋 → 脊 → 胸 → 颈 → 头，两肩 → 肘 → 手，两髋 → 膝 → 踝；
2. **一个合并几何**：袍身、肩、四肢、头、五官、帽子、手持物全部烘焙成一个
   `BufferGeometry`（顶点色区分皮肤/衣料/鞋）；
3. **自动权重**：每个顶点按到 16 段骨骼线段的距离取最近两根，权重按距离的三次方反比，
   关节处自然过渡；
4. **一个 SkinnedMesh、一个材质、一次 draw call**，动画接口与旧 rig 完全一致
   （`rig.arms[i].sh.rotation` 直接是骨骼），所以 `animate.js` 与 NPC 待机动作不用改。

## 现在怎么用

默认仍是旧模型；加上 `?skin=1` 才启用：

```
https://louxiang.louxiang.workers.dev/?skin=1
```

## 为什么还没设成默认

结构是通的（`isSkinnedMesh`、包围盒 0–1.65 m、骨骼世界坐标都对），
但**视觉验收没做完**：蒙皮人物的取景与对比我试了十几次，相机总是被玩家/墙挡住，
没拿到一张能确认"脸、手、衣褶都正常"的图。没验收的东西不设默认——这是这一轮没做完的部分。

## 下一步

1. 做一个调试视角（自由相机），专门用来近距离验收蒙皮；
2. 权重从"距离三次方"改成按部件指定，关节处再手工调；
3. 验收通过后把 `?skin=1` 变成默认，并删掉旧拼装模型。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "蒙皮" in t and "换建模方式" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 换建模方式：骨骼 + 蒙皮（未验收）

**问题 / 想法：** 拼装模型到顶了，换成骨骼 + 蒙皮：一个 SkinnedMesh、16 根骨骼、自动权重。

**做的：** `skinned-human.js`：合并几何 + 顶点色 + 最近两骨权重；接口与旧 rig 一致；`?skin=1` 启用，默认仍旧模型。

**结果：** 结构验证通过（skinned=true、包围盒 0–1.65 m、骨骼坐标正确、2777 顶点都有权重），但**视觉验收没做完**——相机取景反复被挡，没拿到可信的近景图。

**我的判断：** 没验收的功能不设默认。宁可留一个开关，也不把一个"看起来可能坏了"的人物换上去。

**下一步：** 先做自由相机，验收脸/手/衣褶，再谈替换。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
