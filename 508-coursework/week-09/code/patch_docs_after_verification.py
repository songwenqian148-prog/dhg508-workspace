"""One-off doc patches after verifying the Ming plague figure.

    python code/patch_docs_after_verification.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def patch_bibliography() -> None:
    return  # already applied by hand on 2026-11-01
    p = ROOT / "research" / "bibliography.md"
    t = p.read_text(encoding="utf-8")
    old_row = ("| 明末大鼠疫「九门二十万」 | `era-3-ming.js`（`nineGates`） | 1643 年北京九门出尸约二十万 | "
               "⚠️ **未核**：需查《明季北略》《甲申朝事小纪》或现代研究；游戏内应加\"一说\" |")
    new_row = ("| 明末大鼠疫「九门二十万」 | `era-3-ming.js`（`nineGates`） | 1643 年北京九门出尸约二十万 | "
               "✅ **已处理（2026-11-01）**：所谓「九门计数，二十余万也」查无同时代原文，属后世常见说法。"
               "游戏内已改为可核文本（《明史·五行志》「自二月至九月」＋骆养性奏报「死亡枕藉，十室九空」），"
               "并在 `fact` 注明「二十余万」暂存疑；事件名改为「九门出尸」。另参曹树基 1997（华北估算，非北京一城） |")
    assert old_row in t, "plague row not found"
    t = t.replace(old_row, new_row)

    anchor = "| Lynteris (ed.). *Framing Animals as Epidemic Villains*. Springer, 2019. |"
    assert anchor in t, "lynteris row not found"
    add = ("| 曹树基《鼠疫流行与华北社会的变迁（1580—1644年）》，《历史研究》1997 年第 1 期 | "
           "转载：https://www.aisixiang.com/data/120213.html | 明末华北鼠疫的史学估算：万历、崇祯两次大流行，"
           "三省死于鼠疫者合计逾千万；崇祯年间华北死亡约 780 万，其中鼠疫不下 500 万（**非北京一城数字**） | "
           "`通读`（转载全文） |\n")
    t = t.replace(anchor, add + anchor)
    p.write_text(t, encoding="utf-8", newline="")
    print("bibliography patched")


def patch_deck() -> None:
    p = ROOT / "presentation" / "deck.html"
    t = p.read_text(encoding="utf-8")
    t = t.replace("<td>山西起疫 · 疫入京师 · 九门二十万 · 甲申之变</td>",
                  "<td>山西起疫 · 疫入京师 · 九门出尸 · 甲申之变</td>")
    t = t.replace(
        '<li>"九门二十万"：**未核**，需查《明季北略》《甲申朝事小纪》或现代研究</li>',
        '<li>"九门二十万"：**已处理**——引语查无同时代原文，游戏内改用《明史·五行志》与骆养性奏报，并注明存疑</li>')
    t = t.replace(
        '<li>"九门二十万"：<b>未核</b>，需查《明季北略》《甲申朝事小纪》或现代研究</li>',
        '<li>"九门二十万"：<b>已处理</b>——引语查无同时代原文，游戏内改用《明史·五行志》与骆养性奏报，并注明存疑</li>')
    p.write_text(t, encoding="utf-8", newline="")
    print("deck patched")


def patch_readme() -> None:
    p = ROOT / "README.md"
    t = p.read_text(encoding="utf-8")
    row = ("| [presentation/deck.html](presentation/deck.html) | 可直接放映的 HTML 幻灯片（12 页，← → 翻页，N 备注，F 全屏）；Reslides 到位后逐页移植 |")
    assert row in t, "deck row not found"
    add = row + "\n| [presentation/react/](presentation/react/) | React 版幻灯片（Vite，`npm install && npm run dev`）；内容与 deck.html 同一套 |"
    t = t.replace(row, add)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme patched")


if __name__ == "__main__":
    patch_bibliography()
    patch_deck()
    patch_readme()
