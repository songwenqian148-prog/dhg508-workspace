"""Record the per-era verbs in journal, README, design doc and the check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "每段一个动词" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 每段一个动词

**问题 / 想法：** 六段共用一个 goals 结构，玩到第三段就腻。老师说游戏要先回答"它让人能做什么、看到什么"，那就得让每段做的事不一样。

**做的：** 新增 `game/era-rules.js`，每段一条规则：960 夜市补粮、1347 封门夺粮、1640 守夜人与更灵的鼻子、1910 夜里冻僵、1958 定时锣声、2020 粮食馊掉。HUD 第一行显示「本段：……」。

**实测：** 六条规则都触发（food 增减、detect 1→2.4、stam 79.3→76.1），六纪元 0 异常。

**我的思考：** 这只是"轻量差异化"，核心循环没变。但它确实改变了每段的第一反应：960 可以慢慢逛，1347 要赶在封门前囤粮，1958 要记住洞在哪。下一步才是把"史学争议"做进去。

**下一步：** 九门二十万做成两种记载并置；死亡写进下一代史册。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "era-rules.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/first-person.md](research/first-person.md) |"
    add = "| [research/era-rules.md](research/era-rules.md) | 每段一个动词：六段规则的实现与实测 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "每段一个动词" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3d. 每段一个动词（2026-11-02 新增）

六段不再共用同一套循环。每段有一条只属于它的规则：960 夜市补粮、1347 封门夺粮、1640 守夜人、
1910 夜里冻僵、1958 锣声全城搜捕、2020 粮食馊掉。HUD 第一行显示「本段：……」，玩家随时知道这一段在玩什么。

详见 [era-rules.md](era-rules.md)。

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
    if "era-rules.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/first-person.md',", "'research/first-person.md', 'research/era-rules.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
