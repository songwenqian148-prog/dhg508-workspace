"""Generate the English + Chinese game description DOCX."""

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor

OUT = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年" / "Louxiang_Chronicles_Game_Description.docx"

doc = Document()

# base style
style = doc.styles["Normal"]
style.font.name = "Calibri"
style.font.size = Pt(10.5)
style.paragraph_format.space_after = Pt(5)
style.paragraph_format.line_spacing = 1.12
style.element.rPr.rFonts.set(qn("w:eastAsia"), "SimSun")

for section in doc.sections:
    section.top_margin = Pt(54)
    section.bottom_margin = Pt(54)
    section.left_margin = Pt(60)
    section.right_margin = Pt(60)


def ensure_ea(run, font="SimSun"):
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), font)


def title(text, sub=None):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(20)
    r.font.color.rgb = RGBColor(0x2B, 0x1D, 0x10)
    if sub:
        q = doc.add_paragraph()
        q.alignment = WD_ALIGN_PARAGRAPH.CENTER
        s = q.add_run(sub)
        s.italic = True
        s.font.size = Pt(10.5)
        s.font.color.rgb = RGBColor(0x7A, 0x5C, 0x33)


def h(text, level=1):
    p = doc.add_heading(level=level)
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(13 if level == 1 else 11.5)
    r.font.color.rgb = RGBColor(0x5A, 0x3D, 0x1E)
    p.paragraph_format.space_before = Pt(9)
    p.paragraph_format.space_after = Pt(3)


def para(text, bold_lead=None):
    p = doc.add_paragraph()
    if bold_lead:
        r = p.add_run(bold_lead)
        r.bold = True
    p.add_run(text)
    return p


def bullet(text):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(2)
    p.add_run(text)


def table(headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Light Grid Accent 1"
    for i, htext in enumerate(headers):
        cell = t.rows[0].cells[i]
        cell.text = ""
        run = cell.paragraphs[0].add_run(htext)
        run.bold = True
        run.font.size = Pt(9.5)
    for row in rows:
        cells = t.add_row().cells
        for i, val in enumerate(row):
            cells[i].text = ""
            run = cells[i].paragraphs[0].add_run(val)
            run.font.size = Pt(9.5)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


# ============================ ENGLISH ============================
title("Louxiang Chronicles", "A Rat's Chapter: 1640 — Game Description")

para("Louxiang Chronicles is a short, first-person historical survival game told from the point of view of a rat "
     "living through one chapter of Chinese history: the great plague of Beijing in 1640. The rat cannot read, "
     "cannot understand politics, and does not know that it is living through a historical event. It survives, "
     "witnesses, and carries scraps of evidence back to its nest. The player is never told the truth — only what "
     "the rat managed to collect, and which of several incompatible explanations those scraps can support.")

para("Platform: browser (desktop). One chapter. A full run takes about 20–40 minutes. The game is live at "
     "https://louxiang.louxiang.workers.dev.", bold_lead="At a glance. ")

h("1. Premise and Design Principles", 1)
para("The chapter is set in a Beijing alley during the epidemic recorded in the Ming History: “a great plague in "
     "the capital, from the second month to the ninth month.” The player is a rat. It forages, drinks, nests, "
     "breeds, ages, and dies — and along the way it picks up objects: half a prescription, a nailed plank, a dead "
     "rat, a cloth over a well, an altered grain ledger, a foreign letter, paper money, an official notice.")
para("Three principles govern every system:", bold_lead="")
bullet("The rat does not understand. No screen explains “history”; the rat perceives smells, sounds, hunger, cold and fear.")
bullet("The game does not adjudicate. The player can assemble two contradictory explanations at once; the game never says which is true.")
bullet("Explanation lives outside the game. Sources, disputes and uncertainty are kept in a separate research dossier, not in the interface.")

h("2. Core Loop", 1)
para("Survive → witness → collect → assemble → end the chapter.")
bullet("Survive: hunger, thirst, stamina, injury and disease; build a nest, store grain, raise pups.")
bullet("Witness: approach a golden “史” marker to see an event from rat height; the card gives only the rat's senses.")
bullet("Collect: twelve fragments are scattered through the alleys; approach one and press E to carry it home.")
bullet("Assemble: press G to open the evidence board, sort fragments into four hypotheses.")
bullet("End: press M to close the chapter; the game reports what stands, what is still missing, and how many incompatible accounts survive.")

h("3. Survival Systems", 1)
para("The survival layer is deliberately light, so that attention stays on observation rather than on resource "
     "management. Four meters (health, hunger, water, stamina) plus disease pressure drive the loop; the nest "
     "provides healing, storage and breeding; pups continue the lineage after death, so failure ends a generation "
     "rather than the run.")
table(["System", "Behaviour"],
      [["Hunger / thirst", "Drain slowly; food and water are found in alleys, granaries and jars."],
       ["Injury / disease", "Cats, hostile humans and spoiled food cause damage; disease worsens in the plague chapter."],
       ["Nest", "Built on dirt; levels up to heal, store grain and raise pups."],
       ["Lineage", "On death the player continues as a descendant, keeping part of the nest's stores."]])

h("4. Lifespan", 1)
para("A rat lives about two years. To make that visible inside one session, the game compresses time: six in-game "
     "days equal one year, and twelve days equal a full life — roughly eighteen minutes of play.")
table(["Stage", "Days", "Effect", "What the rat feels"],
      [["Young", "0–2", "Speed ×1.06, hunger ×0.90", "Sleek fur, light steps"],
       ["Adult", "3–8", "Baseline", "Grey fur, steady steps"],
       ["Old", "9–11", "Speed ×0.84, hunger ×1.18", "Thin fur, dragging steps"]])
para("The HUD never shows a year. It shows a winter count and a thin bar, labelled in the rat's own language: "
     "“sleek fur, light steps” → “grey fur, steady steps” → “thin fur, dragging steps”. At day twelve the rat dies "
     "of old age and the lineage continues. The historical year advances only in the archive, not on screen — "
     "because the rat does not know what year it is.")

h("5. Evidence and Endings", 1)
para("Twelve fragments support four explanations of the plague: “miasma entering through nose and mouth”, “rats "
     "brought it”, “the water”, and “divine punishment”. Each fragment carries three things only: who left it, what "
     "it smells like, and which explanation it can support. Hypotheses require three fragments and specific sources "
     "(e.g. the miasma account needs court physicians, officials, missionaries or monks).")
para("The chapter ends in one of three states: nothing assembled (“it never understood”), one account standing "
     "(“it assembled only one account”), or two or more standing at once (“they contradict each other, and people "
     "argued for years”). The player is never given a canonical answer.")

h("6. AI Layer", 1)
para("The game uses a language model in four narrow roles, always server-side, always with a fallback:")
table(["Endpoint", "Role", "Constraint"],
      [["/api/npc", "Contextual passer-by lines", "Two lines, period vocabulary, no modern terms, no explaining history"],
       ["/api/reconstruct", "A short fictional reconstruction from collected fragments", "Only fragments present in the record; must label itself as fabrication"],
       ["/api/judge", "A verdict on the rat's life", "Judges witness and entanglement, not morality"],
       ["/api/speculate", "Structured speculation from an evidence combination", "Returns evidence used, assumptions, certainty and contradictions"]])
para("Passer-by lines are generated from a context packet: role, year, night/day, season, recently witnessed events, "
     "and whether the rat is carrying food or injured. Requests are throttled to one every six seconds, queued, and "
     "never block play: the game speaks a static line first and uses the model's line next time. If the network or "
     "the key fails, everything falls back to local templates, so the game never stalls.")

h("7. Human Behaviour", 1)
para("People are not scenery. Each one has a personal reaction profile: one line for their social role, two lines "
     "of their own, and one of four reactions — chase, freeze, call others, or back away. Detection is perceptual "
     "rather than radial: a vision cone of roughly 108 degrees, hearing that notices a rat carrying food, reduced "
     "night vision, and complete invisibility while the rat hides (H).")
para("When a chase fails, the human does not teleport home: it walks to the last place it saw the rat, looks around "
     "for five seconds, and re-engages if the rat reappears. People also shoo cats, and exchange small talk with "
     "each other that has nothing to do with the player — “Did you eat?” “The city gates are closed again.”")
para("Four special NPCs tie the rat to the historical moment: a coffin maker, a city guard, a corpse collector and "
     "a missionary. Each speaks an ordinary line until the rat has witnessed the related event, and only then the "
     "line that carries history — for example the coffin maker: “Seventeen carried out today, twenty tomorrow. Not "
     "enough wood, not enough men.” The rat remembers them by smell, not by title.")

h("8. Historical Grounding", 1)
para("The chapter is built on the Ming History's plague entry, on Luo Yangxing's memorial describing “ten houses "
     "empty”, and on Cao Shuji's 1997 regional estimate; the game deliberately refuses to repeat the popular but "
     "unsourced “two hundred thousand” figure. Every historical claim in the project is tagged as documented, "
     "inferred or invented, and the disputed numbers are presented as competing accounts rather than as facts.")
para("The design accepts a hard limit: a rat cannot verify history. The game therefore does not simulate the past; "
     "it simulates what a witness could have carried out of it.")

h("9. Technology", 1)
para("The game is a single self-contained HTML file (about 1.8 MB) built from vanilla JavaScript modules and "
     "three.js r160, with procedurally generated textures and geometry. It is served by a Cloudflare Worker that "
     "also proxies the DeepSeek API so the key never reaches the browser. The build is covered by 83 unit tests "
     "(vitest, 17 files) and 4 end-to-end browser tests (Playwright), and boots with zero console errors.")

h("10. Controls", 1)
table(["Key", "Action"],
      [["WASD", "Move"], ["E", "Forage / drink / gnaw / pick up a fragment"], ["G", "Evidence board"],
       ["Q", "Observe a historical event"], ["B", "Build or upgrade the nest"], ["H", "Hide"],
       ["M", "End the chapter"], ["Tab", "Archive"], ["Esc", "Pause"]])

h("11. Current Status and Limits", 1)
para("One chapter is complete and playable: survival, lifespan, fragments, endings, AI lines, AI verdict, human "
     "perception and four historical NPCs. The evidence board is a list rather than a drag-and-drop board; the "
     "chapter has four events; and the AI layer is optional by design. The current build is the deliverable; a "
     "second chapter has deliberately not been started, so that this one can be finished properly.")

# page break, then Chinese
doc.add_page_break()

title("陋巷纪年", "一章：1640 —— 游戏说明（中文版）")

para("《陋巷纪年》是一款短篇第一人称历史生存游戏，视角是一只生活在 1640 年北京大鼠疫中的老鼠。"
     "它不识字，不懂政治，也不知道自己正活在一段历史里。它只是活下去、看见、把巷子里的碎片叼回窝。"
     "玩家永远不会被告知真相，只能看到这只鼠收集到了什么，以及这些碎片能支撑起哪几种互相矛盾的说法。")

para("平台：浏览器（桌面）。一章。一周目约 20–40 分钟。线上地址：https://louxiang.louxiang.workers.dev。",
     bold_lead="一览。 ")

h("一、前提与设计原则", 1)
para("本章发生在《明史·五行志》所记「京师大疫，自二月至九月」的北京巷子里。玩家是一只鼠：觅食、饮水、筑巢、"
     "繁殖、衰老、死亡；沿途叼回半张药方、钉门的木条、一只死鼠、井口的布、被涂改的账页、洋人的信、纸钱和告示。")
para("三条原则贯穿所有系统：", bold_lead="")
bullet("鼠不懂。界面里没有「历史」的解释，只有气味、声音、饥饿、寒冷和害怕。")
bullet("不裁决。玩家可以同时拼出两种对立说法，游戏从不告诉你哪一种是真的。")
bullet("解释在游戏外。史料、争议与不确定，都放在独立的研究文档里，不放进界面。")

h("二、核心循环", 1)
para("生存 → 见证 → 收集 → 拼合 → 收束。", bold_lead="")
bullet("生存：饥、渴、体力、伤病；筑巢、存粮、育崽。")
bullet("见证：靠近金色「史」标记，以鼠的高度看见一件史事，卡片只给鼠的感官。")
bullet("收集：巷子里散着 12 块碎片，靠近按 E 叼回。")
bullet("拼合：按 G 打开案板，把碎片归入四种说法。")
bullet("收束：按 M 结束本章，游戏报告哪几种说法成立、还缺什么。")

h("三、生存系统", 1)
table(["系统", "行为"],
      [["饥渴", "缓慢下降；巷子、粮行、陶罐里能找到食物与水。"],
       ["伤病", "猫、敌意的人、腐坏食物造成伤害；瘟疫章里疾病更重。"],
       ["巢", "在泥地上筑巢，升级后可疗伤、存粮、育崽。"],
       ["血脉", "死亡后由子代接续，保留部分存粮。"]])
para("生存层刻意做轻：注意力应该放在观察，而不是资源管理。")

h("四、寿命", 1)
para("鼠的寿命约两年。为了让一局之内能看见它老去，游戏压缩了时间：6 天等于一年，12 天等于一生，约 18 分钟。")
table(["阶段", "天数", "效果", "鼠的感受"],
      [["还小", "0–2", "速度 ×1.06、饥饿 ×0.90", "毛色油亮 · 脚步轻"],
       ["壮年", "3–8", "基准", "毛色发灰 · 脚步稳"],
       ["老了", "9–11", "速度 ×0.84、饥饿 ×1.18", "毛色稀疏 · 脚步拖"]])
para("HUD 不显示公元年份，只显示「第几个冬天」和一条细寿命条，用鼠的语言标注：毛色油亮 → 毛色发灰 → 毛色稀疏。"
     "第 12 天老死，子代接续。历史年份只在史册里推进，因为鼠不知道今年是哪一年。")

h("五、证据与结局", 1)
para("12 块碎片支撑四种关于疫源的说法：戾气从口鼻入、老鼠带来、水的问题、天谴。每块碎片只带三样东西："
     "谁留下的、什么味道、能支持哪一种说法。每种说法要 3 块，并且来源要够（例如「戾气」需要太医院、官府、"
     "传教士或僧人）。")
para("结局只有三种：什么都没拼出来、只成立一种、两种以上同时成立。玩家永远不会拿到标准答案。")

h("六、AI 层", 1)
table(["端点", "作用", "约束"],
      [["/api/npc", "路人的即时台词", "两句、当时的词、不许现代词、不许解释历史"],
       ["/api/reconstruct", "依据碎片写一段杜撰", "只能用记录里的碎片，必须声明是杜撰"],
       ["/api/judge", "给这一章写判词", "评见证与牵连，不评道德"],
       ["/api/speculate", "对一组证据做结构化推测", "返回用到的证据、假设、确信度与矛盾"]])
para("路人台词由上下文包生成：身份、年份、昼夜、季节、最近见过的史事、鼠是否叼着食物或受伤。请求 6 秒节流、"
     "排队，绝不阻塞游戏：先说静态台词，模型的话下次再用。断网或密钥失效时全部回落到本地模板。")

h("七、人的行为", 1)
para("每个人都有自己的反应档案：一句身份话、两句自己的话、四种反应之一——追、愣住、喊人、退开。"
     "发现鼠靠的是感知而不是半径：约 108 度的视锥、能听见叼着食物的鼠、夜里视力下降、按 H 藏起来则完全不可见。")
para("追丢之后不会瞬间回家：走到最后看见鼠的位置，原地张望五秒，鼠再出现就重新追。人还会赶猫、彼此搭话，"
     "说的内容与玩家无关——「吃了没？」「城门又关了。」")
para("四个特殊 NPC 把鼠和历史连起来：棺材铺掌柜、守城兵、收尸人、传教士。平时他们说日常话，"
     "只有鼠亲眼见过对应史事之后，才会说出带历史的那一句。鼠记住他们靠气味，不靠头衔。")

h("八、史料依据与边界", 1)
para("本章依据《明史·五行志》的疫事、骆养性「十室九空」的奏报，以及曹树基 1997 年的区域估算；"
     "游戏刻意不采用流传很广但查无原文的「二十余万」。项目里每一条历史主张都标了「据 / 推断 / 设」，"
     "有争议的数字以并置的方式呈现，而不是当作事实。")
para("设计接受一个硬限制：鼠无法验证历史。所以游戏模拟的不是过去本身，而是一只见证者可能带出来的东西。")

h("九、技术", 1)
para("单文件 HTML（约 1.8 MB），原生 JavaScript 模块 + three.js r160，纹理与几何程序化生成；"
     "由 Cloudflare Worker 提供页面并代理 DeepSeek，密钥不进浏览器。构建覆盖 83 项单元测试（vitest，17 个文件）"
     "与 4 项 Playwright 浏览器测试，启动零控制台错误。")

h("十、操作", 1)
table(["按键", "作用"],
      [["WASD", "移动"], ["E", "觅食 / 饮水 / 啃咬 / 叼碎片"], ["G", "案板"],
       ["Q", "观察史事"], ["B", "筑巢 / 升级"], ["H", "藏匿"],
       ["M", "走完这一章"], ["Tab", "史册"], ["Esc", "暂停"]])

h("十一、现状与边界", 1)
para("一章已完整可玩：生存、寿命、碎片、结局、AI 台词、AI 判词、人的感知与四个历史 NPC。"
     "案板仍是列表而不是拖拽板；本章只有四个事件；AI 层按设计可关闭。当前版本即交付版本；"
     "第二章刻意没有开工，先把这一章做完。")

OUT.parent.mkdir(parents=True, exist_ok=True)
doc.save(OUT)
print("saved", OUT)
