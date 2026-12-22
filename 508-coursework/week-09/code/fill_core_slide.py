"""Fill the core-literature slide with a comparison row."""

import json
from pathlib import Path

P = Path(__file__).resolve().parent.parent / "presentation" / "slides.json"
data = json.loads(P.read_text(encoding="utf-8"))
deep = data["slides"][7]

blocks = deep["blocks"]
if not any(b.get("type") == "note" and "三篇放在一起" in b.get("text", "") for b in blocks):
    blocks.append({
        "type": "cols",
        "cols": [
            {
                "title": "三篇的共同点",
                "items": [
                    "都不认为历史只是人的选择",
                    "都把「非人」放在城市与制度里看，而不是当背景",
                    "都用具体材料说话：下水道、野外记录、问卷"
                ]
            },
            {
                "title": "它们的分歧",
                "items": [
                    "de Bondt & Jaffe：关心治理与可见性（谁被看见）",
                    "Rees：关心史学怎么承认能动性（证据问题）",
                    "Vandewalle 等：关心玩家是否享受（体验问题）"
                ]
            },
            {
                "title": "我站在哪",
                "items": [
                    "用前两篇的问题意识做机制",
                    "用第三篇的方法检验它是否好玩",
                    "三者冲突的地方，就是我这个设计的张力所在"
                ]
            }
        ]
    })
    blocks.append({
        "type": "note",
        "text": "三篇放在一起看：它们分别回答「谁被看见」「凭什么算能动」「玩家会不会买账」，而我的设计正好卡在这三问的交叉点上。"
    })
    P.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
    print("core-literature slide filled")
else:
    print("already filled")
