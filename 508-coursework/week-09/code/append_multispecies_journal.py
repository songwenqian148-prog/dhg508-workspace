"""Append the multispecies journal entry (idempotent)."""

from pathlib import Path

p = Path(__file__).resolve().parent.parent / "research" / "research-journal.md"
t = p.read_text(encoding="utf-8")
marker = "多物种与植物视角"
if marker in t:
    print("already there")
    raise SystemExit

entry = """

---

## 2026-11-01 · 多物种与植物视角

**问题 / 想法：** 老师让读动植物视角的历史。我原本只做了「鼠」这一个非人视角，想知道历史学怎么处理「不只人」的世界，再把能用的部分做进游戏。

**读到的：** Gibson & Brits 编《Covert Plants》（2018，开放获取）导论：植物不再是沉思的被动对象，而像「主体、利益相关者、表演者」；但作者同时承认 “we can’t ‘speak plant’”。这一句比前面那句更有用——它承认代言的限度。van Dooren 等（2016）《Multispecies Studies》两次都 403，没读到，只记在书目里，不当论据。

**做的：**
1. 新表 `data/neighbors.js`：每段纪年 3–4 个「其他住户」（动物/草木），能查的写出处，查不到的标待核。
2. 史册新增「同一时期的其他住户」，放在「你们不知道的事」与「关于道德」之间。
3. `game/flora.js`：史事会改地形——1958 土高炉砍树（实测 4→1 棵），全民打鼠踩草，1910 焚尸与 2020 封城各留一句。

**我的思考：** 植物的历史性不在它「想什么」，而在它遭遇了什么。加旁白会把它变成人；改地形、留记录，才让它保持「不会跑、不会说话」的位置。这也补上鼠账缺的一半：鼠账记鼠做的，草木记人类动作的余波。

**下一步：** 拿到 van Dooren 等再核 “arts of attentiveness”；文集里城市/殖民植物那几篇还没读。
"""

p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
print("journal appended")
