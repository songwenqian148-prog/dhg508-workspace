"""Record the LLM judge in journal, README, design and check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "LLM as a judge" in t:
        print("journal already has it")
        return
    entry = """

---

## 2026-11-02 · LLM as a judge

**问题 / 想法：** 结束时的总结是我自己写死的文字，等于我替玩家下了结论。想让一个 LLM 评审这段鼠生「留下了什么、哪些是它能动的」，而且不判道德。

**做的：**
1. `judge_server.py`：本机代理，key 从 `week-08/.env` 读，调 deepseek-chat（JSON 模式），CORS 允许 file:// 页面；每次调用记 tokens 与估算成本。
2. `game/judge.js`：结束时收集这一局的记录（世代、死法、鼠账、回声、联系人、见识），先用本地模板判词占位，再请求 LLM 替换。
3. 结束界面新增「判词」面板，显示评审来源与三项分数（活下来 / 牵连 / 见证）。

**实测：** 一次真实调用 442 tokens（约 ¥0.0018），判词写到「鼠未留下可考痕迹……能动性限于生存半径，结构性力量远大于个体选择」；服务未起时显示本地判词。

**我的思考：** 把「总结」交给 LLM，其实把作者的解释权让出去了一部分。好处是它真的会读这一局的数字；坏处是它可能道德化、不可复现，而且我无法验证它是否按 prompt 走。这一层更适合叫「评审」，不是「评测」。

**下一步：** 做一次对照：同一份记录让人和两个模型各评一遍，看分歧在哪。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "llm-judge.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/companion.md](research/companion.md) |"
    add = "| [research/llm-judge.md](research/llm-judge.md) | 结束时的 LLM 判词：架构、prompt、成本与限制 |\n"
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "LLM as a judge" in t or "判词" in t:
        print("design already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3h. 结束时的判词（LLM as a judge，2026-11-02 新增）

一局结束后，把这一局的记录（世代、死法、鼠账、回声、联系人、见识）交给 LLM 评审，
要求它说明「这段鼠生在历史里留下了什么、哪些是它能动的」，并明确不判道德。
评审经本机代理调用（key 不进客户端）；服务未起时用本地模板判词。
三项分数：活下来 / 牵连 / 见证。

详见 [llm-judge.md](llm-judge.md)。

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
    if "llm-judge.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/companion.md',", "'research/companion.md', 'research/llm-judge.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    journal()
    readme()
    design()
    check()
