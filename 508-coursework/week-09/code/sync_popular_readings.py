"""Record the two popular readings in bibliography, journal, README, check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def bib() -> None:
    p = ROOT / "research" / "bibliography.md"
    t = p.read_text(encoding="utf-8")
    if "Stowaway" in t:
        print("bibliography already has them")
        return
    add = """

## F. 通俗读物（不作学术依据）

- Shute, Joe. *Stowaway: The Disreputable Exploits of the Rat*. London: Bloomsbury Wildlife, 2024. 272 pp. ISBN 978-1-3994-0250-7.
  - 状态：`未读全文`，仅据 *Publishers Weekly*（2024-04-09）与 *BookPage*（2024-07）两篇书评。
  - 用途：「Stowaway（偷渡者）」框架——鼠的扩散依附于人类运输。已做成游戏史册的「跟着人走」一节；不引用其任何史实结论（书中转述的黑死病"虱蚤传播"说法不采用）。
- Campbell, Alison. *Ratwise: Sensing and Perception — How Your Rats Experience the World*. 电子书，96 pp.
  - 状态：`未获取`。Kobo / Everand 仅商品页，无试读；Open Library 无记录；Google Books API 当日配额耗尽。
  - 用途（待定）：若拿到，作为「鼠的感官」一节的核对清单；属宠物鼠科普，不作学术论据。
"""
    p.write_text(t.rstrip() + add, encoding="utf-8", newline="")
    print("bibliography updated")


def journal() -> None:
    p = ROOT / "research" / "research-journal.md"
    t = p.read_text(encoding="utf-8")
    if "Stowaway" in t:
        print("journal already has the entry")
        return
    entry = """

---

## 2026-11-01 · 两本通俗读物：Shute 与 Campbell

**问题 / 想法：** 同学提到 Joe Shute《Stowaway》（2024）与 Alison Campbell《Ratwise: Sensing and Perception》，问有没有可取之处。

**读到的：** Shute 没拿到全文，只读到 PW 与 BookPage 两篇书评——巴黎鼠口普查说鼠的分布"紧贴人类活动"，公园里反而少（有苍鹭、狐狸）；阿尔伯塔"无鼠省"被作者当成政治修辞质疑；Apopo 训练鼠嗅地雷与结核；鼠门齿终生生长；养鼠观察到分食与"哀悼"。Campbell 完全没拿到正文：Kobo/Everand 无试读、Open Library 无记录、Google Books 当日配额耗尽。

**做的：** 取 Shute 的「偷渡者」框架，做成一节「跟着人走」（六段运输线：漕船、商船、驿马粮车、中东铁路、运粮卡车、快递纸箱），并加成就「偷渡客」（在 1347 或 1910 完成迁徙时解锁）。Campbell 没有任何内容可做，只在书目里标"未获取"。

**我的思考：** Shute 有用，但只能当问题意识与叙事材料——它最好的一句话是"鼠不是走进历史的，是搭着人走进去的"。书里转述的黑死病"虱蚤传播"结论我不采用，因为鼠疫传播链在史学上仍有争论，我读过的 Rees 与 de Bondt & Jaffe 都不支持一句话结论。Campbell 目前无法判断，需要拿到文件。

**下一步：** 若拿到 Ratwise，做「鼠的感官」一节（胡须/嗅觉/听觉），并标明是通俗读物。
"""
    p.write_text(t.rstrip() + entry, encoding="utf-8", newline="")
    print("journal appended")


def readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    if "popular-readings.md" in t:
        print("readme already linked")
        return
    anchor = "| [research/multispecies-pass.md](research/multispecies-pass.md) |"
    add = ("| [research/popular-readings.md](research/popular-readings.md) | 两本通俗读物的评估："
           "Shute《Stowaway》可用在哪、Campbell《Ratwise》为何暂时用不上 |\n")
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")


def check() -> None:
    p = ROOT / "code" / "check_week9.mjs"
    t = p.read_text(encoding="utf-8")
    if "popular-readings.md" in t:
        print("check already updated")
        return
    t = t.replace("'research/graphics-pass.md', 'research/multispecies-pass.md',",
                  "'research/graphics-pass.md', 'research/multispecies-pass.md', 'research/popular-readings.md',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")


if __name__ == "__main__":
    bib()
    journal()
    readme()
    check()
