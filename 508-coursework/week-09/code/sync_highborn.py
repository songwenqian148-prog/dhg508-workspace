"""Document the highborn contacts and verify all eras."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def companion_doc() -> None:
    p = ROOT / "research" / "companion.md"
    t = p.read_text(encoding="utf-8")
    if "高处的人" in t:
        print("companion doc already updated")
        return
    add = """

---

# 追加：高处的人（身份不分高低贵贱）

「一个认得你的人」只写了墙角里的人。但"怎么对待鼠"的权力在另一些人手里：
粮商、检疫官、太医院医官、防疫官、街道干部、社区医生。

每段纪年因此有两个联系人：

| 纪年 | 低处的人（可以喂） | 高处的人（只能看） |
| --- | --- | --- |
| 960 | 乞丐 阿六 | 粮商 · 沈记粮行 |
| 1347 | 收尸人 老聂 | 港口检疫官 |
| 1640 | 更夫 陈三 | 太医院医官 |
| 1910 | 淘粪工 王二 | 防疫官 |
| 1958 | 拾荒的右派 老周 | 街道干部 |
| 2020 | 露宿者 阿海 | 社区医生 |

## 高处的人怎么玩

- **不能做朋友**：靠近 2.4 格，他会皱眉、叫人——被发现半径 ×1.9，持续 7 秒。
- **只能远远看**：在 2.4–7 格之间，每秒积累 0.8「见识」，9 为满。
- 2 / 5 / 9 解锁三句话，是"他怎么想鼠"的视角。例如 1910 的防疫官：

  > 「他让人把旱獭和鼠一起烧掉，也让人戴上口罩。」
  > 「他下令封城，把车厢改成病房；外国人起初不肯听他的。」
  > 「他在报告里写：先灭鼠，再谈别的。」

- 史册「高处的人」一节显示身份、见识值和解锁的话。成就「远远看见」（见识 9）。

![1910 的防疫官](../generated/highborn-1910.png)

## 为什么这样区别

低处的人可以和你建立**关系**（喂、陪、被记住）；高处的人只能让你**看见**（他决定怎么处置你，你只能远远看）。
这不是身份歧视，而是权力结构：鼠和乞丐共享空间，和防疫官共享的是"被处理"这件事。

## 实测（`probe_highborn.mjs`）

```
spawned {"role":"粮商","title":"沈记粮行","insight":0}
watched {"insight":7,"stage":2,"alert":0,"mul":1}
alerted {"alert":6.85,"mul":1.9}
codex   "粮商 · 沈记粮行　见识 7/9　他让伙计在粮囤四周埋瓦罐…"
errors  []
```

## 限制

- 高处的人不会走动、不会死，也不会真的改变世界（比如下令灭鼠后地图没变化）。
- 三句话是我按史料改写的，不是原文；史册里不标出处，只在研究笔记里说明。
- 「见识」只能在一个纪元内积累，换纪元清零。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("companion doc appended")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "高处的人" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · 高处的人

**问题 / 想法：** 用户说「无论身份高低贵贱」——不能只写乞丐收尸人。可鼠和高处的人建立不了关系，只能"看见"。

**做的：** 每段纪年加第二个联系人（粮商、港口检疫官、太医院医官、防疫官、街道干部、社区医生）。靠近 2.4 格会惊动他（被发现半径 ×1.9，7 秒）；在 2.4–7 格之间每秒积累 0.8「见识」，2/5/9 解锁三句"他怎么想鼠"的话。史册新增「高处的人」一节，成就「远远看见」。

**实测：** 粮商正常生成；远看 8 秒见识 7、解锁第二句；走近触发警觉 6.85 秒、半径 1.9；史册一节正常；六纪元无异常。

**我的思考：** 低处的人可以建立关系（喂、陪、被记住），高处的人只能让你看见（他决定怎么处置你）。这个区别不是身份歧视，是权力结构：鼠和乞丐共享空间，和防疫官共享的是"被处理"。

**下一步：** 高处的人应该真的能改变世界——下令灭鼠后地图上多出夹子、毒饵站，而不是只说话。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "高处的人" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3g. 高低两种联系人（2026-11-02 新增）

每段纪年有两个联系人：低处的（乞丐、收尸人、更夫、淘粪工、拾荒者、露宿者）可以喂、可以陪、会被记住；
高处的（粮商、检疫官、医官、防疫官、街道干部、社区医生）只能远远看，靠近即惊动（被发现半径 ×1.9）。
前者给"关系"，后者给"见识"——3/5/9 解锁三句"他怎么想鼠"的话。

详见 [companion.md](companion.md)。

"""
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("design updated")


if __name__ == "__main__":
    companion_doc()
    journal()
    design()
