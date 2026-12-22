"""Document the wall-fix pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "week-09"


def doc() -> None:
    p = ROOT / "research" / "ai-nav.md"
    if p.exists():
        print("ai-nav.md exists")
        return
    p.write_text("""# 撞墙与卡墙：两个反馈的修法（2026-11-02）

朋友反馈：**猫会卡在墙里出不来**；**路人行为低能、老是撞墙**。

## 先量，再改

写了一个探针（`week-09/code/probe_stuck.mjs`）：直接以 1/60 秒步进 `updateHuman` / `updateCat` 2400 帧，
统计两件事——**位移小于 2 mm 的帧占比（bump）**、**中心落在 T.WALL 格的帧占比（inWall）**。

改之前（纪元一）：

| | bump 最大 | inWall |
| --- | --- | --- |
| 人 | 2.8% | 0 |
| 猫 | 1.5% | 0 |

## 四个修法

1. **切向滑墙**：`moveToward` 发现位移不到预期的 25% 时，沿墙试探 ±0.9 / ±1.7 / ±2.4 弧度，
   选一个真的能走的切向，而不是继续往里顶。
2. **换目标与脱困**：连续 0.45 秒没挪动 → 清路径、返回"到了"让调用者换目标；
   累计 1.0 秒 → `unstuckEntity()` 找最近的可走格把人挪出来。
3. **目标可达性**：`newWp` 不再只判断"这格能站"，还要 `navPath` 能走到——
   隔着墙的院子不再被选成巡逻目标。
4. **猫走地面**：猫原来用 `climber=true` 寻路，BFS 把墙当路，于是会穿墙、卡在墙里；
   改成 `false`，只走地面。`syncEntity` 每帧兜底：谁卡进实体格就挪出来。

## 改之后（六个纪元）

| 纪元 | 人的 bump 最大 | 猫的 bump 最大 | inWall |
| --- | --- | --- | --- |
| 960 | 0.6% | 0.3% | 0 |
| 1347 | 0.3% | 0.4% | 0 |
| 1640 | 0.6% | 0.3% | 0 |
| 1910 | 0.5% | 0.3% | 0 |
| 1958 | 0.5% | 0.3% | 0 |
| 2020 | 0.5% | 0.4% | 0 |

最差从 2.8% 降到 0.6%，**没有一个实体落在墙格里**。

## 回归测试

`week-10/tests/tests/unit/nav.spec.js`：

- 切向滑墙的角度表存在；
- 0.45 秒换目标、1.0 秒脱困；
- `newWp` 用 `navPath` 校验可达性；
- 猫的三处 `moveToward` 都传 `false`；
- `syncEntity` 里有 `unstuckEntity` 兜底。

## 还没解决的

- 探针只测"没动"，不测"看起来蠢"——比如人贴着墙来回蹭但一直在动。
- 猫不再爬墙；如果以后要猫上房，需要单独的"垂直攀爬"状态，而不是把墙当路。
""", encoding="utf-8", newline="")
    print("ai-nav.md written")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "猫卡墙" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 猫卡墙与路人撞墙

**反馈：** 朋友说猫会卡在墙里；路人老是撞墙。

**先量：** 探针以 1/60 步进 2400 帧，统计 bump（位移 < 2 mm）与 inWall（中心在墙格）。改前最差 2.8% / 0。

**改法：** 切向滑墙（±0.9/±1.7/±2.4 弧度试探）；0.45 s 换目标、1.0 s 脱困；newWp 校验 navPath 可达；猫改用地面寻路（原来 climber=true 会把墙当路）。

**结果：** 六纪元 bump 最大 0.6%，inWall 全 0。

**我的思考：** 猫卡墙的根因不是碰撞，是"它以为墙是路"——把 climber 传成 true，BFS 就真的穿墙。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    doc()
    journal()
