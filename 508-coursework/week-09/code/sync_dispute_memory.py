"""Record the dispute card and death memory in journal, README, design, check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "两种记载" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 两种记载与血脉里的死法

**问题 / 想法：** 三件事的最后两件：历史在游戏里只是"事实清单"，死亡也只是"换一代"。

**做的：**
1. 观察卡支持 `dispute`：把「九门出尸」写成三条并置——同时代（《明史·五行志》+骆养性奏报，只有形容词）、现代研究（曹树基 1997，华北约 780 万）、后世转述（「二十余万」，查无出处）。
2. 史册新增「血脉里的死法」：列出最近六代祖先的死法，数据来自 `gens` 里 `die()` 写入的 `died` 与 `cause`。

**实测：** 争论卡三行俱在；死亡后 `gens` 记下 `died:1640` 与死因，史册立刻显示「第1代 · 霜灰 · 1640　被一只野猫咬断喉咙（测试）」。

**我的思考：** 第一条是我最想要的改动。它让玩家看到的不是"北京死了二十万"，而是"同时代只有形容词、现代只有区域估算、二十万找不到出处"。史学第一次以"对不上"的形态出现在游戏里。

**下一步：** 死法可以再往前一步（影响下一代的能力或结局）；另外还有几处可以做成争论（1910 的焚尸日期、1958 的除四害数字）。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "dispute-and-memory.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/era-rules.md](research/era-rules.md) |"
    add = "| [research/dispute-and-memory.md](research/dispute-and-memory.md) | 两种记载并置与「血脉里的死法」 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "血脉里的死法" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3e. 史学争论与死亡的记忆（2026-11-02 新增）

- **`dispute` 字段**：观察卡可并列展示同一件事的多种记法，不给结论。「九门出尸」现在同时列出同时代记载、曹树基的区域估算、以及查无出处的「二十余万」。
- **「血脉里的死法」**：史册列出最近六代祖先的死法（`die()` 写入 `gens` 的 `died` / `cause`），死亡第一次留在界面上。

详见 [dispute-and-memory.md](dispute-and-memory.md)。

"""
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("design updated")


def check() -> None:
    p = ROOT / "code" / "check_week9.mjs"
    t = p.read_text(encoding="utf-8")
    if "dispute-and-memory.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/era-rules.md',", "'research/era-rules.md', 'research/dispute-and-memory.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
