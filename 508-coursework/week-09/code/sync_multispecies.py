"""Record the multispecies pass in the bibliography, journal and design doc."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def bibliography() -> None:
    p = ROOT / "research" / "bibliography.md"
    t = p.read_text(encoding="utf-8")
    if "Covert Plants" in t:
        print("bibliography already updated")
        return
    add = """

### A2 · 植物与多物种（本轮新增）

- Gibson, Prudence & Baylee Brits (eds.). *Covert Plants: Vegetal Consciousness and Agency in an Anthropocentric World*. punctum books, 2018. ISBN 9781947447691. DOI 10.21983/P3.0207.1.00. 开放获取：OAPEN PDF。
  - 状态：`通读（导论）`。导论 p.12–13 论"植物不再是沉思的被动对象，而像主体/利益相关者/表演者"，并自认限度："we can't 'speak plant'"。
  - 用途：为游戏里"草木只被改动、不被代言"的处理提供依据。
- van Dooren, Thom, Eben Kirksey & Ursula Münster. "Multispecies Studies: Cultivating Arts of Attentiveness." *Environmental Humanities* 8(1) (2016): 1–23. DOI 10.1215/22011919-3527695.
  - 状态：`未获取`。Duke 直链与 UNSW 仓库副本均返回 403（2026-11-01 两次尝试）。不作文本论据，仅记录。
  - 待办：若拿到，核 "arts of attentiveness" 与游戏「按 Q 观察」的关系。
"""
    anchor = "\n## B."
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("bibliography updated")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "多物种" in t:
        print("journal already has the entry")
        return
    entry = """

---

## 2026-11-01 · 多物种与植物视角

**问题 / 想法：** 老师让读动植物视角的历史。我原本只做了"鼠"这一个非人视角，想知道历史学怎么处理"不只人"的世界，再把能用的部分做进游戏。

**读到的：** Gibson & Brits 编《Covert Plants》（2018，开放获取）导论：植物不再是沉思的被动对象，而像"主体、利益相关者、表演者"；但作者承认 "we can't 'speak plant'"。这一句我觉得比前面那句更有用——它承认代言的限度。van Dooren 等（2016）的《Multispecies Studies》两次都 403，没读到，只记在书目里，不当论据。

**做的：**
1. 新表 `data/neighbors.js`：每段纪年 3–4 个"其他住户"（动物/草木），能查的写出处，查不到的标待核。
2. 史册新增「同一时期的其他住户」，放在「你们不知道的事」与「关于道德」之间。
3. `game/flora.js`：史事会改地形——1958 土高炉砍树（实测 4→1 棵），全民打鼠踩草，1910 焚尸与 2020 封城各留一句。

**我的思考：** 植物的历史性不在它"想什么"，而在它遭遇了什么。加旁白会把它变成人；改地形、留记录，才让它保持"不会跑、不会说话"的位置。这也补上鼠账缺的一半：鼠账记鼠做的，草木记人类动作的余波。

**下一步：** 拿到 van Dooren 等再核 "arts of attentiveness"；文集里城市/殖民植物那几篇还没读。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def design() -> None:
    p = ROOT / "research" / "design-document.md"
    t = p.read_text(encoding="utf-8")
    if "同一时期的其他住户" in t:
        print("design doc already updated")
        return
    anchor = "### 4. 史册、血脉与迁徙"
    add = """### 3c. 多物种层：草木与其他动物（2026-11-01 新增）

- **`data/neighbors.js`**：每段纪年列出 3–4 个「其他住户」，分动物与草木；能查到的写出处，查不到的标「待核」。
- **史册「同一时期的其他住户」**：与鼠账并列——鼠账记鼠做了什么，这一节记别人承受了什么。
- **`game/flora.js`**：史事会改地形（1958 土高炉砍树、全民打鼠踩草），或只留一句记录（1910 焚尸、2020 封城）。
- **依据**：Gibson & Brits 编《Covert Plants》（2018）导论——植物不是被动对象，但我们也"没法替植物说话"，所以只写遭遇、不写心声。

详见 [multispecies-pass.md](multispecies-pass.md)。

"""
    if anchor in t:
        t = t.replace(anchor, add + anchor, 1)
    else:
        t = t.rstrip() + "\n\n" + add
    p.write_text(t, encoding="utf-8", newline="")
    print("design doc updated")


if __name__ == "__main__":
    bibliography()
    journal()
    design()
