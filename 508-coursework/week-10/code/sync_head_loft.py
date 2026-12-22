"""Document the head-loft pass and the procedural ceiling."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "放样头" in t:
        print("doc already has head loft")
        return
    add = """

---

# 追加：放样头，以及程序化建模的天花板（2026-11-02）

## 这一轮

头不再是球，改成 **11 个椭圆环放样**：从颈根到颅顶，下颌收窄、颧骨外扩、眉弓前凸、颅顶收圆；
眼睛加了上睑与睫毛线，眼白被压进睑裂里，不再像贴上去的球。

![放样头](../generated/skin-front.png)

## 天花板在哪

继续加零件，收益已经很小了。原因不在代码，在方法：

- **程序化几何**擅长规则形（瓦、罐、箱、建筑），不擅长有机形（人脸、布褶）；
- 人脸的可信度来自**连续曲面的微妙起伏**（眼窝的凹陷、鼻唇沟、下颌角），
  这些用球/盒/放样拼，永远会在某个角度露出"拼装感"；
- 布料的可信度来自**真实的褶皱与重力**，程序化的"袍子"只能是一个锥面。

## 真正的"更高级"需要什么

| 方案 | 效果 | 代价 |
| --- | --- | --- |
| 导入 CC0 雕刻人物（GLB，base64 内嵌） | 立刻是"作品级"的脸与手 | 体积 +0.5–3 MB；需要 GLTFLoader（ESM，要改构建）；服饰要另配或改贴图 |
| Blender 自建一套低模角色 | 可控、贴合年代 | 需要美术工时；不是代码能替代的 |
| 继续程序化 | 只能到"风格化" | 每加一层，收益递减 |

现在这套是"风格化低模"的上限：远看成立，近看是拼装。
再往上，必须换成**雕刻资产**，而不是继续写几何代码。

## 如果换成内嵌 GLB

可行性：把 `.glb` 转 base64 塞进 `skinned-human.js`，运行时 `atob` → `ArrayBuffer` → `GLTFLoader.parse()`。
单文件仍然成立，只是 HTML 从 1.1 MB 涨到 1.5–4 MB。需要先把 r160 的 GLTFLoader（ESM）
包成经典脚本，或者给构建加一个 ESM 入口。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "放样头" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 放样头，以及承认程序化的天花板

**做的：** 头改成 11 环放样（下颌、颧骨、眉弓、颅顶），眼睛加上睑与睫毛线。

**判断：** 继续加零件的收益已经很小。程序化几何擅长规则形，不擅长有机形；人脸的可信度来自连续曲面的微妙起伏，拼装永远会在某个角度露馅。

**结论：** 现在是"风格化低模"的上限。再往上必须换雕刻资产（内嵌 GLB，体积 +0.5–3 MB，需要 GLTFLoader），或者 Blender 自建。
不是代码能替代的。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
