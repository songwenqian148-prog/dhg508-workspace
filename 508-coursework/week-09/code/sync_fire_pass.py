"""Append the fire-graphics journal entry and link the note from README/design."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "火焰重做" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-01 · 火焰重做：让火像火

**问题 / 想法：** 原来的火是一张泪滴贴图 + 橙色点精灵，俯视角下看成一团团橙色圆斑；贴图不转、没有风、光只有单频闪烁。要的是"像火"，不是"更多粒子"。

**改了四处：**

1. 贴图：128px，外焰＋白热内焰＋热底三层，咬碎边缘、削薄顶端，舌形收窄。
2. 着色器：新增 `pangle`（粒子自转）与径向 alpha 压制，边缘不出方块。
3. 粒子：新增 type 4「火体」（大、软、慢、低 alpha）托住整团火；温度色按寿命走黑体近似；新增全局风 `fireWind`；大火时自动降发射预算。
4. 光：三段频率叠加闪烁、强度 15→26、颜色随亮度偏黄白。

**实测：** 单火与四格连片火都在无头 Chrome 里截了图（`generated/fire-single.png`、`generated/fire-after.png`），`fires.length` 正常，无 JS 异常。

**我的思考：** 这一轮其实是在"补真实感的四个支点"——形状、温度、风、光。粒子数不是瓶颈，**信息量**才是：有自转与温度渐变之后，同样的粒子数看起来完全不一样。另外我把"像素风"和"真实火焰"的张力写进了限制里：火的精细度已经略高于环境，再往上提就得连环境一起改。

**设计变更：** 无（纯表现层）。笔记见 [graphics-pass.md](graphics-pass.md)。

**下一步：** 若继续：给火加 billboard 网格与热扰动；或者反向走，把火做得更"低多边形"，与环境统一。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    anchor = "| [research/content-pass.md](research/content-pass.md) |"
    if "graphics-pass.md" in t:
        print("readme already linked")
        return
    add = ("| [research/graphics-pass.md](research/graphics-pass.md) | 火焰特效重做：贴图、自转、温度色、风、光（含截图与复核命令） |\n")
    t = t.replace(anchor, add + anchor)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


if __name__ == "__main__":
    journal()
    readme()
