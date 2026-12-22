"""Rewrite the skinned section: it works now and is default."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    start = t.find("# 追加：换建模方式——骨骼 + 蒙皮（实验中")
    if start < 0:
        print("section missing")
        return
    new = """# 追加：换建模方式——骨骼 + 蒙皮（已设为默认）

拼装模型的天花板是关节：部件之间永远有缝，人物再多画 20 个零件也只是"更细的积木"。
这一轮换了管线，而且踩通了一个硬 bug。

## 做了什么

`js/models/skinned-human.js`：

1. **16 根骨骼**：髋 → 脊 → 胸 → 颈 → 头，两肩 → 肘 → 手，两髋 → 膝 → 踝；
2. **一个合并几何**：袍身、肩、四肢、头、五官、帽子、手持物烘焙成一个 `BufferGeometry`（顶点色区分皮肤/衣料/鞋）；
3. **局部权重**：每个顶点只和"骨骼链上的邻居"（父/子）混合，避免左右手被缝到一起；
4. **一个 SkinnedMesh、一个材质、一次 draw call**；动画接口与旧 rig 一致，`animate.js` 与 NPC 待机动作未改。

![蒙皮人物](../generated/skin-front.png)

## 那个硬 bug

第一版人物炸成一团尖刺。原因不是权重，是**索引几何没展开**：

`CylinderGeometry` / `SphereGeometry` 是 indexed geometry，我按 `position.count` 直接读顶点，
把索引顺序丢了——三角形被连到了错的顶点上。修法是合并前对每个部件调 `toNonIndexed()`。

修完之后又调了两轮权重（先"最近两根骨骼"→ 会把左右手缝在一起；改成"只和父子骨骼混合"），
模型才对。

## 现状

- **默认启用**；`?skin=0` 回退到旧的拼装模型。
- 验证：`isSkinnedMesh=true`、包围盒 0–1.65 m、2777 顶点全部带权重、六纪元 0 异常。
- 视觉：身体轮廓连续、关节没有裂缝；**脸仍然粗糙**（眼睛、鼻子是几个小球与方块），下一步才是表情与五官。

## 下一步

1. 脸：眼窝、鼻梁、嘴形，至少做出"看得清的五官"；
2. 手指：现在是整只手的球；
3. 骨骼再加两根（锁骨、脚趾），跑步时肩和脚才不僵。
"""
    p.write_text(t[:start] + new, encoding="utf-8", newline="")
    print("doc rewritten")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    marker = "## 2026-11-02 · 蒙皮：炸成尖刺"
    if marker in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 蒙皮：炸成尖刺，然后修好

**症状：** 换到骨骼蒙皮后，人物炸成一团尖刺，头浮在空中。

**排查：** 先怀疑权重（最近两根骨骼会把左右手缝在一起），改成只和父子骨骼混合——仍然炸。
真正的原因是**索引几何没展开**：`CylinderGeometry`/`SphereGeometry` 是 indexed，
我按 `position.count` 直接读顶点，索引顺序丢了，三角形全连错。合并前对每个部件 `toNonIndexed()` 后正常。

**结果：** 默认改为蒙皮，`?skin=0` 回退旧模型。身体轮廓连续，关节无裂缝；脸仍粗糙。

**我的思考：** 这个 bug 的教训是"先验证最基础的假设"——我一直盯着权重，却没检查几何本身的三角形顺序。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
