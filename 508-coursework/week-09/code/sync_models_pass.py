"""Document the modelling pass (cat + humans)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def graphics() -> None:
    p = ROOT / "research" / "graphics-pass.md"
    t = p.read_text(encoding="utf-8")
    if "猫与人的建模" in t:
        print("graphics note already has it")
        return
    add = """

---

# 追加：猫与人的建模（2026-11-01）

低多边形的短板在**轮廓**和**脸**。这一轮只补这两处，没有加面数预算以外的东西。

## 猫（`js/models/cat.js`）

- **轮廓**：身体两侧加了肩、臀两个球体，胸口加一圈浅毛；原来是一个直筒。
- **脸**：脸颊毛、下颌、鼻头、眉骨、胡须垫；眼睛加了高光球；耳尖加一撮毛。
- **脚**：每只掌加三个脚趾。
- **尾巴**：7 节加到 8 节，底粗尖细，末两节自然上钩。
- **动画**（`animate.js`）：行走时背脊左右摆、身体上下起伏；静止时尾巴上钩；**眨眼**（每 2–6 秒一次，0.14 秒闭合）；头会转向玩家。

## 人（`js/models/human.js`）

- **轮廓**：方肩换成球体肩；躯干与长袍都收窄；长袍改用**上窄下宽的截锥**（新增 `gTaper()`），不再像木桶。
- **脸**：原来眼睛嵌在头骨里（z=0.115 < 半径 0.128），几乎看不见；现在推到 z=0.128，并补了下颌、耳朵、眉、鼻。嘴也移到表面。
- **手**：加拇指与袖口。
- **脚**：鞋头收圆。
- **帽**：斗笠加帽檐与帽顶、毡帽改成圆顶加帽带、布帽加折叠。
- **动画**：走路时头略点、躯干前倾；站立时重心轻微左右换。

## 截图

| 1958 · 工人/干部/捕鼠队 | 960 · 农夫/商人/兵 |
| --- | --- |
| ![1958](../generated/humans-1958.png) | ![960](../generated/humans-song.png) |

| 2020 · 市民/骑手/消杀 | 1640 · 野猫 |
| --- | --- |
| ![2020](../generated/humans-2020.png) | ![猫](../generated/models-1640.png) |

## 复核

```bash
node ../../week-09/code/probe_eras.mjs          # 六个纪元，0 异常
node ../../week-09/code/shot_humans.mjs 4 x.png # 1958 的人
node ../../week-09/code/shot_models.mjs 2 y.png # 1640 的猫
```

## 限制

- 人仍然没有手指与衣服褶皱：面数预算都花在轮廓和脸上了。
- 猫没有独立的耳朵/尾巴物理，只有程序化摆动。
- 人脸在强逆光下仍会糊成一团，因为只有顶点色没有贴图。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("graphics note appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "猫与人的建模" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-01 · 猫与人的建模

**问题 / 想法：** 场景、火和环境都提过一档，但角色还是"方块人 + 圆筒猫"。要补的是轮廓和脸，不是面数。

**做的：**
- 猫：肩臀球体、脸颊/下颌/眉骨/胡须垫、眼高光、脚趾、耳尖毛、8 节尾巴；动画加眨眼、背脊摆动、头转向玩家。
- 人：球体肩、躯干与长袍收窄、长袍改截锥（新增 `gTaper()`）；把嵌在头骨里的眼睛推出来，补下颌、耳朵、眉、鼻；手加拇指与袖口；鞋头收圆；三种帽子重做；走路头略点、站立重心左右换。

**发现的一个老 bug：** 人的眼睛原来放在 z=0.115，而头球半径 0.128——眼睛整个埋在头里，所以远看是一张没有五官的蛋。推出来之后，脸才成立。

**实测：** 六个纪元 0 JS 异常；三组截图（960 / 1958 / 2020 的人，1640 的猫）。

**下一步：** 手部（手指）、衣服褶皱、猫的尾巴物理。这些都会开始吃帧率，要先做性能基准。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    graphics()
    journal()
