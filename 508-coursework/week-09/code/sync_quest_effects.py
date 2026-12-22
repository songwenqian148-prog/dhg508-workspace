"""Document quest consequences + save, and update journal/README/design/check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def npc_doc() -> None:
    p = ROOT / "research" / "npc-quests.md"
    t = p.read_text(encoding="utf-8")
    if "支线的后果" in t:
        print("npc doc already updated")
        return
    add = """

---

# 追加：支线的后果（2026-11-02）

原来支线只是"做完给信任"。现在每条支线都真的改变一点东西，而且写进史册。

| 人 | 支线 | 做完之后 |
| --- | --- | --- |
| 阿六（960） | 给他三口吃的 | 他朝巷子那头努嘴：**附近空地补出三处粮** |
| 老聂（1347） | 替他看一眼船 | 他告诉你哪几户不能靠近：**疫气累积速度 ×0.7** |
| 陈三（1640） | 陪他站一会儿 | 学会更点：**夜间被发现半径 0.72→0.58** |
| 王二（1910） | 给他带两口 | 他让出背风一角：**在他 3 格内不再冻掉体力** |
| 老周（1958） | 锣响时躲一次 | 学会屏气：**藏匿时被发现的半径再 ×0.65** |
| 阿海（2020） | 给他两件亮东西 | 分半条毯子：**粮馊掉的速度 ×0.6** |

- 完成后信任 +18、成就「他托付的事」；
- 史册「一个认得你的人」下会多一行「你替这些人做过事」；
- 后果在**本纪元内一直生效**，换纪元重置（不同的人、不同的帮助）。

## 高处的人也有标记

他们头顶现在显示 `？0/9`～`？9/9`，看清到 9 变成 `✓`——不是任务，是"看见"的进度。
离得太近仍然会惊动他（被发现半径 ×1.9，7 秒），这是和"低处的人"最大的区别。

## 顺手修的几件事

1. **加了存档**：每段纪元开始写一份快照（纪元、世代、成就、亮物、变异、支线），
   标题页出现「继续：纪元 N · 第 M 代」。巢穴与存粮不存（跨纪元本来就重置）。
2. **喂食只提示一次**：原来接支线时一次喂食会弹两条 toast，现在只弹「收下了（x/3）」。
3. **1958 躲藏支线判定修正**：原来检查 `eraSweep > 0 && player.hidden`，
   但锣声在藏好时立刻归零，永远判不到；现在单独记一个 `sweepHidden` 标记。

## 实测

```
q960   {"before":{"food":33,"stage":"offer"},"after":{"stage":"done","flag":true,"food":36,"log":1}}
save   {"era":0,"gens":1,"flags":1} {"hasBtn":true,"label":"继续：纪元 1 · 第 1 代"}
resume {"state":"play","era":"song","gens":1,"flag":true}
q1958  {"stage":"done","flag":true} {"role":"街道干部","insight":0,"marker":"？0/9"}
errors []
```

六个纪元 0 异常。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("npc doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "支线的后果" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 支线的后果，与顺手修的三件事

**问题 / 想法：** 支线做完只加信任，没有后果；另外自己发现几个小毛病。

**做的：**
1. 六条支线各自落地：补三处粮 / 疫气慢 30% / 夜里更轻 / 靠着他暖 / 藏得更深 / 粮坏得慢。效果用 `questFlags` 控制，写进史册「你替这些人做过事」。
2. 高处的人头顶也加标记「？N/9」，看清到 9 变 ✓。
3. 加了存档：每段纪元开始快照，标题页「继续：纪元 N · 第 M 代」，跨纪元可续。
4. 修：喂食双 toast；1958 躲藏支线因锣声立刻归零而永远判不到，改用 `sweepHidden`。

**实测：** 960 支线完成 → 粮 33→36、flag、log 各 1；存档写入后标题页出现继续按钮，点进去纪元与 flag 都恢复；1958 支线 done；六纪元 0 异常。

**我的思考：** 支线有后果之后，NPC 才真正"在人鼠之间"——他给你的不是道具，是他知道的那点东西。

**下一步：** 把后果做成跨纪元的（比如王二活没活过冬天，影响下一段史册的一句话）。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "支线的后果" in t:
        print("readme already updated")
        return
    anchor = "| [research/performance.md](research/performance.md) |"
    add = ("| [research/npc-quests.md](research/npc-quests.md) | NPC 行头、支线与支线后果（含存档） |\n")
    # 已有 npc-quests 链接则跳过
    if "npc-quests.md" not in t:
        t = t.replace(anchor, add + anchor, 1)
        p.write_text(t, encoding="utf-8", newline="")
        print("readme linked")
    else:
        print("readme already has the link")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "支线的后果" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3l. 支线的后果与存档（2026-11-02 新增）

六条支线各有实际效果（补粮、疫气减速、夜间潜行、取暖、藏匿、粮腐减速），完成后写入史册；
高处的人以「？N/9」显示被看清的进度；每段纪元开始自动存档，标题页可「继续」。

"""
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("design updated")


if __name__ == "__main__":
    npc_doc()
    journal()
    readme()
    design()
