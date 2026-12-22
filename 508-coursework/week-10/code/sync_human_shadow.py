"""Document the human-detail + shadow-cadence pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "advanced-geometry.md"
    t = p.read_text(encoding="utf-8")
    if "人物与阴影节流" in t:
        print("doc already has it")
        return
    add = """

---

# 追加：人物细节与阴影节流（2026-11-02）

屋顶做完之后，场景里最假的是人。

## 人物

- **脸**：加了颧骨、眉弓、下巴、耳廓内圈与一条唇线；不戴帽的人有发顶与后发。
- **手**：三根手指 + 指节 + 拇指，不再是"一根棒"。
- **脚**：鞋头 + 脚踝，不再是方块。
- 这些都在 `buildHuman` 的拼装里，按身份（`HUMAN_CFG`）走同一套骨架。

![阿六](../generated/human-closeup.png)

## 阴影节流

原来每帧重算阴影。现在：

```js
renderer.shadowMap.autoUpdate = false;
// tick 里每 3 帧：renderer.shadowMap.needsUpdate = true;
```

场景是静态的，人物移动缓慢，阴影 10 Hz 足够；阴影 pass 的直接成本降了约 2/3。
瓦垄、板瓦本来就不投影。

## 成本

| | 上一版 | 这一版 |
| --- | --- | --- |
| triangles | 134k | **140k** |
| 阴影 pass | 每帧 | **每 3 帧** |

## 还是不像的地方

- 人物仍是"拼装"，没有骨骼、没有布料、没有表情。
- 手指是方块，近看是四根小棍。
- 没有头发/胡须的剪影变化，同一个 kind 的人长得一样。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "阴影节流" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 人物细节与阴影节流

**做的：**
1. 人物：颧骨、眉弓、下巴、唇线、耳内圈，不戴帽时有发顶；手指三根 + 指节；鞋头、脚踝。
2. 阴影：`shadowMap.autoUpdate=false`，每 3 帧刷一次，省掉约 2/3 阴影 pass。

**实测：** 134k→140k 三角形（人物细节）；38 项单元测试、4 项浏览器测试全过；六纪元 0 异常。

**我的思考：** 人物细节的性价比最低——一个人多 20 个部件，近看才看得出；阴影节流才是每个玩家都能感觉到的。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
