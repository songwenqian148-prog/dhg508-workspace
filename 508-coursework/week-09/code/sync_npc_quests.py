"""Record the NPC outfits + quests pass."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "支线" in t and "行头" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · NPC 的行头与支线

**问题 / 想法：** 玩家说支线不明显、NPC 都穿得差不多。

**做的：**
1. `HUMAN_CFG` 加了 12 个身份：乞丐（破碗打狗棒）、收尸人（绳圈拖板）、更夫（灯笼）、淘粪工（扁担桶）、拾荒者（麻袋）、露宿者（毯子）、粮商（账本）、检疫官（提灯）、医官（药方）、防疫官（喷雾）、干部（袖章）、社区医生（手机）。
2. 每个身份一个待机动作：端碗、拖拽、敲更、扁担晃、弯腰、打盹、打算盘、喷药、挥手、看手机。
3. 支线：头顶 **！** 可接（按 E）、**？0/3** 进行中、**✓** 完成。六段支线各不一样（喂三口 / 看一段史事 / 陪 20 秒 / 喂两口 / 锣响时躲 / 两件亮物）。完成 +18 信任、成就「他托付的事」、史册记一行。

**实测：** 阿六 `！` → 接支线 `？0/3` → 喂三口 → done，信任 60；无异常。

**我的思考：** 之前 NPC 是"功能点"，玩家看不出差异。现在至少能靠剪影认出"这是挑担的"还是"这是提灯的"。

**下一步：** 支线太轻——最好有一条能把鼠的选择和人的命运连起来（比如喂不喂他，决定他活不活得下去）。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "npc-quests.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/llm-judge.md](research/llm-judge.md) |"
    add = "| [research/npc-quests.md](research/npc-quests.md) | NPC 的行头、待机动作与六段支线 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "支线" in t and "行头" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3k. 行头与支线（2026-11-02 新增）

十二个 NPC 各有行头（破碗、绳圈、灯笼、扁担、麻袋、毯子、账本、喷雾器、手机…）与待机动作；
「认得你的人」各有一段支线，头顶用 `！` / `？进度` / `✓` 标出，史册记录状态。
完成支线 +18 信任、成就「他托付的事」。

详见 [npc-quests.md](npc-quests.md)。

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
    if "npc-quests.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/llm-judge.md',", "'research/llm-judge.md', 'research/npc-quests.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
