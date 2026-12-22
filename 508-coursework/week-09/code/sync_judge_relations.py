"""Append the relations dimension to the judge note and README/check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def doc() -> None:
    p = ROOT / "research" / "llm-judge.md"
    t = p.read_text(encoding="utf-8")
    if "判词也判「人情」" in t:
        print("judge doc already updated")
        return
    add = """

---

# 追加：判词也判「人情」（2026-11-02）

支线做完之后，判词多了第四项：**relations（人情）**。

- 记录里新增 `quests`（替谁做过什么）、`companion.quest`、`highborn.insight`；
- prompt 要求：如果记录里有 quests，**必须点名至少一个人**，说明这件事在人和鼠之间留下了什么；
- 本地判词同样算这一项：`quests × 2.2 + 信任 / 22`。

真实一次输出（三条支线：阿六、陈三、老周）：

> 宋初汴梁，阿六予三口食，鼠得活而人得片刻托付，人鼠间留下一次交换。1640 年陈三陪其站一会儿，
> 京师大疫中人与鼠共享停顿……1958 年老周以锣响令其躲一次，拾荒右派与鼠达成默契，信任 71。

分数：活下来 7 ｜ 牵连 6 ｜ 见证 7 ｜ **人情 6**。

游戏内实测（无头浏览器，结束时）：

```
local  {"title":"判词 · 本地评审（离线）"}
final  {"title":"判词 · LLM 评审","scores":"活下来 5 ｜ 牵连 3 ｜ 见证 6 ｜ 人情 4"}
```

## 限制

- 「人情」是主观分，同一份记录两次调用可能差 2 分。
- 只有支线会进入 quests；普通喂食、陪伴不点名。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("judge doc appended")


if __name__ == "__main__":
    doc()
