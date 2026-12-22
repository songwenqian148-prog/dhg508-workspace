"""Sync the week-09 docs with the game content pass (2026-11-01)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def patch_design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    anchor = "### 4. 史册、血脉与迁徙"
    assert anchor in t, "design anchor missing"
    add = """### 3b. 无意识的传播与「你们不知道的事」（2026-11-01 新增）

- **`driftPassive()`**：在瘟疫纪元里，只要玩家周围有人，`impact.plague` 就会自己上涨——鼠**没有"不传播"的选项**，除非躲开所有人。这是把 Rees 的「collective intractability」做成机制：能动性不需要意图。
- **`UNSEEN` / `unseenL`**：按纪元与阈值解锁若干条**鼠永远感知不到、但人记下来了**的后果，单列在史册「你们不知道的事」一节。它把"鼠的不知道"从限制变成内容，同时把史学引进来。
- **道德中立**：鼠账计数改成描述性命名（「被你们啃掉的粮」「跟着你们走的病」），成就「借刀杀猫」改为「夹子上的猫（你没有为它难过）」，且偷粮不设任何奖惩。

详见 [content-pass.md](content-pass.md)，含改动位置、实测数据与复核命令。

"""
    t = t.replace(anchor, add + anchor)
    p.write_text(t, encoding="utf-8", newline="")
    print("design patched")


def patch_deck() -> None:
    p = ROOT / "presentation" / "deck.html"
    t = p.read_text(encoding="utf-8")
    t = t.replace('<li>观察卡双行（人类称它 / 鼠感到）：让双声道在游玩中可见</li>',
                  '<li>观察卡双行（人类称它 / 鼠感到）已实现；本轮新增「无意识传播」与「你们不知道的事」</li>')
    t = t.replace('<li>观察卡双行（人类称它 / 鼠感到）</li>',
                  '<li>观察卡双行已实现；新增无意识传播与「你们不知道的事」</li>')
    p.write_text(t, encoding="utf-8", newline="")
    print("deck patched")


def patch_readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    anchor = "| [research/reading-notes.md](research/reading-notes.md) |"
    assert anchor in t, "readme anchor missing"
    add = ("| [research/content-pass.md](research/content-pass.md) | 内容优化笔记：鼠的无意识传播、"
           "「你们不知道的事」、道德中立（含实测与复核命令） |\n")
    t = t.replace(anchor, add + anchor)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme patched")


def patch_journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "内容优化：让视角特质与历史深度同时成立" in t:
        print("journal already has the entry")
        return
    entry = """

---

## 2026-11-01 · 内容优化：让视角特质与历史深度同时成立

**问题 / 想法：** 老师给的方向是三条一起抓：鼠不懂历史、鼠的行为在改变历史、鼠没有道德。先审了一遍现有设计，发现"声明"都在（鼠目文本、观察卡双声道、史册的「关于道德」），缺的是让它们在机制上真的发生。

**改了三处：**

1. **无意识传播**（`impact.js` `driftPassive`）：瘟疫纪元里，周围有人时 `impact.plague` 自己上涨。鼠没有"不传播"的选项——这不是选择，是存在。实测纪元三 20 秒涨 1.4。
2. **「你们不知道的事」**（`UNSEEN`/`unseenL`）：按阈值解锁"鼠感知不到、但人记下来"的后果，单列在史册。强制 `plague=31` 后触发 2 条，同时巷中回声 3 条。
3. **道德中立**：鼠账计数改成描述性命名；成就「借刀杀猫」→「夹子上的猫（你没有为它难过）」；偷粮不设奖惩。

**我的思考：** 第 2 条是这次最满意的改动。它把"鼠的不知道"从**限制**变成**内容**：玩家读到的是鼠的盲区，同时也是人写的历史。两种记录（账、名册、尾巴数、监测后台 vs 味道、热度、声音）对不上，这个"对不上"本身就是史学问题——正好接住 de Bondt & Jaffe 的可见性论点。

**没做的：** 没给鼠加任何解释性旁白（那会毁掉视角）；没给 unseen 配演出（它们是人记下来的，文字最合适）；没改 24 段鼠目文本（审过，除文件头注释外没有"历史/朝代/道德"这类词）。

**设计变更：** 见 [content-pass.md](content-pass.md)；设计文件新增 §3b。

**下一步：** unseen 与曹树基 1997 的数字对读；考虑给 unseen 加"已解锁 / 共几条"的计数。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


if __name__ == "__main__":
    patch_design()
    patch_deck()
    patch_readme()
    patch_journal()
