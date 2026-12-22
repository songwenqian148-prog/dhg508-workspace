"""Record the companion feature in journal, README, design and check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "一个认得你的人" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 一个认得你的人

**问题 / 想法：** 鼠和人之间只有"害兽—受害者"这一种关系，人始终是功能性的。想让鼠真的被某个人"认得"。

**做的：** 每段纪年加一个住在最底层的人（乞丐、收尸人、更夫、淘粪工、拾荒的右派、露宿者），信任 0–100：喂粮 +14、安静待着每 5 秒 +3。20/45/70/90 分别解锁三句话、留粮、轰猫、给东西。史册新增「一个认得你的人」一节。

**实测：** 阿六（乞丐）正常生成，喂一口信任 0→14；拉到 92 时碗里有粮、礼物已给、第三句话解锁；史册一节正常显示。无 JS 异常。

**我的思考：** 这是整个游戏里第一个"不为了生存"的行为——喂他并不回血、不给粮，只是让一个人记住你。鼠账讲的是鼠对人做了什么，这一节讲的是人和鼠之间发生了什么。

**下一步：** 他会死吗？如果让他死在某段史事里，下一代鼠再遇到"另一个他"，关系就有了时间的重量。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "companion.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/dispute-and-memory.md](research/dispute-and-memory.md) |"
    add = "| [research/companion.md](research/companion.md) | 一个认得你的人：底层身份 NPC 与信任机制 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "一个认得你的人" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3f. 一个认得你的人（2026-11-02 新增）

每段纪年有一个住在最底层的人：乞丐、收尸人、更夫、淘粪工、拾荒的右派、露宿者。
信任 0–100 由喂粮与陪伴累积；20/45/70/90 解锁三句话、留粮、轰猫、给东西。
史册单列「一个认得你的人」。这是游戏里第一个不服务于生存的行为——喂他并不回血。

详见 [companion.md](companion.md)。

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
    if "companion.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/dispute-and-memory.md',", "'research/dispute-and-memory.md', 'research/companion.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
