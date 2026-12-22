"""Soften the opening and add English originals + Chinese translations.

    python code/edit_slides_originals.py
"""
import json
from pathlib import Path

P = Path(__file__).resolve().parent.parent / "presentation" / "slides.json"
data = json.loads(P.read_text(encoding="utf-8"))
slides = data["slides"]

# ---- 1. 第一页：语气放缓，不要像在下命令 ----
intro = slides[0]
for b in intro["blocks"]:
    if b["type"] == "p":
        b["text"] = ("我尽量顺着课上给的四个问题讲：设计是什么、有什么意义、谁讨论过、我贡献了什么。"
                     "四个部分各过一遍，最后把文献和技术栈收个尾。中间想打断我，随时说。")
        break
# 去掉“你可以随时打断我”这种略带指令感的卡片标题
for b in intro["blocks"]:
    if b["type"] == "cols":
        b["cols"][0]["title"] = "中途有问题就打断我"
        b["cols"][0]["items"] = ["游戏开在旁边的窗口里", "想看的机制我可以现场点开", "引文和页码都可以追问"]
        break

# ---- 2. 文献页：英文题目 + 中文译名分列 ----
lit = slides[6]
for b in lit["blocks"]:
    if b["type"] == "table" and b["head"][0] == "历史段落":
        b["head"] = ["历史段落", "游戏里的事件", "原文（外文原题 / 中文原书）", "中文译名或说明", "读到哪"]
        b["rows"] = [
            ["960 汴梁", "夜市、官仓、走水", "孟元老《东京梦华录》（一手史料）", "—", "已核卷三"],
            ["1640 京师", "九门出尸", "曹树基《鼠疫流行与华北社会的变迁（1580—1644年）》", "—", "通读"],
            ["1910 关外", "旱獭、口罩、焚尸", "Michaleas et al., “The Manchurian pandemic of pneumonic plague (1910–1911)”",
             "《满洲肺鼠疫大流行（1910—1911）》", "摘要"],
            ["1347 / 2020", "鼠账、毒饵", "de Bondt & Jaffe, “Rats and Sewers: Urban Modernity Beyond the Human”",
             "《鼠与下水道：超越人类的城市现代性》", "通读"],
            ["鼠目本身", "24 段「鼠目所见」", "Rees, “Wildlife agencies: practice, intentionality and history in twentieth-century animal field studies”",
             "《野生动物的能动性：二十世纪动物野外研究中的实践、意图与历史》", "通读"],
            ["游戏机制", "代谢、鼠账", "Chapman, Digital Games as History", "《作为历史的数字游戏》", "书评"],
            ["游戏机制", "观察卡", "Kapell & Elliott (eds.), Playing with the Past: Digital Games and the Simulation of History",
             "《与过去游戏：数字游戏与历史模拟》", "线索"],
            ["游戏机制", "五维真实感", "Vandewalle et al., “Enjoying My Time in the Animus”",
             "《在 Animus 里享受时光：历史游戏的感知真实感与享受》", "通读（稿件）"]
        ]
        break

# ---- 3. 三件核心文献：原文 + 译文 + 与我的关系 ----
deep = slides[7]
for b in deep["blocks"]:
    if b["type"] == "cols":
        b["cols"] = [
            {
                "title": "de Bondt & Jaffe（2022）· 原文与译文",
                "items": [
                    "原文：“A modern city was one in which infrastructure was mobilized to remove both sewage and ‘trash animals’ from sight… waging a war on rats.”（p.68）",
                    "译：「现代城市，是把基础设施动员起来，把污水与『垃圾动物』一并移出视野的城市……同时对鼠开战。」",
                    "原文：“The sewers need rats in order to stay unclogged.”（p.70）",
                    "译：「下水道需要鼠，才不至于堵塞。」",
                    "与我的关系：鼠账不是害兽作乱，而是可见性治理的一个环节"
                ]
            },
            {
                "title": "Rees（2017）· 原文与译文",
                "items": [
                    "原文：“…the evidence left in texts, words, and tools that trace the historical unwillingness of individual members of domestic species – and the collective intractability of vermin species – to submit to human authority.”（p.127）",
                    "译：「……文字、词语与工具里留下的证据，记录着家养动物个体、以及害兽这一类物种在集体层面，如何不肯服从人的权威。」",
                    "与我的关系：鼠账模拟的正是这种「难以管束」；能动性不必以意图为前提"
                ]
            },
            {
                "title": "Vandewalle 等（2023）· 原文与译文",
                "items": [
                    "原文：“…especially perceptual pervasiveness and character involvement are good realism predictors of enjoyment across game genres.”（accepted manuscript p.20）",
                    "译：「……尤其是感知弥漫性与角色卷入，是跨游戏类型都成立的、对『享受』的良好预测项。」",
                    "原文：五维「character involvement / perceptual pervasiveness / social realism / freedom of choice / simulational realism」（p.3–4）",
                    "译：角色卷入 / 感知弥漫性 / 社会真实感 / 选择自由 / 模拟真实感",
                    "与我的关系：我放弃感知弥漫性，押注角色卷入与模拟真实感——一半有依据，一半是赌"
                ]
            }
        ]
        break

P.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
print("slides.json updated: opening softened, originals + translations added")
