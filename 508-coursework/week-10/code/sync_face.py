"""Document the face pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "脸：从" in t:
        print("doc already has face")
        return
    add = """

---

# 追加：脸与手（2026-11-02）

蒙皮跑通之后，人物最假的地方从"关节"变成了"脸"。

## 脸

眼睛不再是两个黑点，而是四层：**眼窝（暗肤色）→ 眼白 → 瞳孔 → 高光**；
再加上眉弓与眉毛、鼻梁与鼻头（带两个鼻孔）、上唇、唇线、下唇、下巴、颧骨、耳廓。
头的下半部加了一个压扁的颌骨，侧脸不再是鸡蛋。

## 手

原来整只手是一个球。现在是**手掌 + 四根手指 + 拇指**，手指并到手掌骨上——
蒙皮之后它们会跟着手腕一起动，不需要额外骨骼。

![脸与手](../generated/skin-front.png)

## 代价

三角形从 133k 涨到约 140k（每张脸多约 30 个小几何，合并后仍是一次 draw call）。

## 还是不像的地方

- 眼睛是嵌在脸上的球，不是眼睑里的眼球；没有眨眼。
- 没有表情、没有胡须、没有发际线差异。
- 鼻子是"盒 + 球"，侧脸能看出拼装。
- 耳朵是压扁的球，没有耳廓结构。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "脸与手" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 脸与手

**做的：** 眼睛四层（眼窝/眼白/瞳孔/高光）、眉弓与眉毛、鼻梁鼻头鼻孔、上下唇与唇线、下巴、颧骨、耳廓、压扁的颌骨；手掌 + 四指 + 拇指。

**结果：** 侧脸不再是鸡蛋，手不再是球；仍是一次 draw call。

**我的思考：** 脸的高低差全在"层次"，不在面数——同样是球，四层叠起来就像眼睛，一层怎么调都是黑点。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
