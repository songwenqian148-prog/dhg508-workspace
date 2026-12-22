"""Append the dispute/memory journal entry (idempotent on a unique heading)."""

from pathlib import Path

p = Path(__file__).resolve().parent.parent / "research" / "research-journal.md"
t = p.read_text(encoding="utf-8")
heading = "· 两种记载与血脉里的死法"
if heading in t:
    print("already there")
    raise SystemExit

entry = """

---

## 2026-11-02 · 两种记载与血脉里的死法

**问题 / 想法：** 三件事的最后两件：历史在游戏里只是「事实清单」，死亡也只是「换一代」。

**做的：**
1. 观察卡支持 `dispute`：把「九门出尸」写成三条并置——同时代（《明史·五行志》+ 骆养性奏报，只有形容词）、现代研究（曹树基 1997，华北约 780 万）、后世转述（「二十余万」，查无出处）。
2. 史册新增「血脉里的死法」：列出最近六代祖先的死法，数据来自 `gens` 里 `die()` 写入的 `died` 与 `cause`。

**实测：** 争论卡三行俱在；死亡后 `gens` 记下 `died:1640` 与死因，史册立刻显示「第1代 · 霜灰 · 1640　被一只野猫咬断喉咙（测试）」。

**我的思考：** 第一条是我最想要的改动。它让玩家看到的不是「北京死了二十万」，而是「同时代只有形容词、现代只有区域估算、二十万找不到出处」。史学第一次以「对不上」的形态出现在游戏里。

**下一步：** 死法可以再往前一步（影响下一代的能力或结局）；另外还有几处可以做成争论（1910 的焚尸日期、1958 的除四害数字）。
"""

p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
print("journal appended")
