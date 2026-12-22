"""Record the first-person mode in journal, README and the week-9 check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "第一视角" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 第一视角：鼠的眼睛

**问题 / 想法：** 游戏一直是第三视角，玩家"看着一只鼠"，而不是"用鼠的眼睛看"。想试试第一视角能不能成立。

**做的：** 新增 `game/first-person.js`，按 V 切换。相机放在鼠眼高度（离地 8.5 厘米），朝向沿用 `camAz/camPitch` 但夹在 −30°～+16°；切进去时隐藏鼠模型与投影圆，加一层很轻的暗角；走动时相机有 0.6 厘米起伏。键位提示补了 `V 第一视角`。

**实测：** 切进去 `firstPerson: true`、鼠模型不可见、相机 y=0.286；再按一次全部恢复。六个纪元无异常。

**我的思考：** 第一视角把"矮"这件事直接压在视线上：墙比人高、草像树、人的腿在画面里走动。这比任何文字都更接近设计想说的"鼠的尺度"。但代价是看不见自己——鼠的胡须、鼻尖、身体都不在画面里，身体感反而弱了。

**下一步：** 若继续：pointer lock、第一视角专用的视野遮蔽（胡须/鼻尖）、贴墙时的近裁剪处理。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "first-person.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/popular-readings.md](research/popular-readings.md) |"
    add = "| [research/first-person.md](research/first-person.md) | 第一视角：实现方式、实测与限制（按 V 切换） |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def check() -> None:
    p = ROOT / "code" / "check_week9.mjs"
    t = p.read_text(encoding="utf-8")
    if "first-person.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/multispecies-pass.md', 'research/popular-readings.md',",
                  "'research/multispecies-pass.md', 'research/popular-readings.md', 'research/first-person.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    check()
