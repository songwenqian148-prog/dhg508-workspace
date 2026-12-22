"""Add the multispecies layer to the deck (formal register)."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / "presentation" / "slides.json"
data = json.loads(P.read_text(encoding="utf-8"))
slides = data["slides"]

# ---- 文献表：加一行「草木」 ----
lit = slides[6]
for b in lit["blocks"]:
    if b.get("type") == "table" and b.get("head") and b["head"][0] == "历史段落":
        if not any(r[0] == "草木" for r in b["rows"]):
            idx = next(i for i, r in enumerate(b["rows"]) if r[0] == "鼠目本身")
            b["rows"].insert(idx + 1, [
                "草木",
                "巷口被砍的树",
                "Gibson & Brits (eds.), Covert Plants: Vegetal Consciousness and Agency in an Anthropocentric World",
                "《隐秘的植物：人类中心世界中的植物意识与能动性》",
                "通读（导论）",
            ])
        break

# ---- 部分四：把草木写进设计与贡献 ----
env_slide = slides[5]
for b in env_slide["blocks"]:
    if b.get("type") == "q" and b.get("n") == 1:
        b["text"] = ("井、下水、粮仓、木栏、毒饵站、摄像头；还有不会跑的那些——树、草、苔。"
                     "六个纪元共用同一套巷子结构，只换材质与道具；火、烟、光都从这套结构里长出来。")
    if b.get("type") == "q" and b.get("n") == 2:
        b["text"] = ("基础设施的形状决定谁能活、谁被清除：1958 是把鼠赶出来打，2020 是把鼠监测起来。"
                     "同一口井、同一道墙，治理方式换了，鼠的活法就换了；树在 1958 被砍去烧炉，草在 2020 长到齐膝。")
    if b.get("type") == "q" and b.get("n") == 4:
        b["text"] = ("环境由布景转为论证：玩家走的路，就是城市的接缝。植物不进旁白，只被改动——"
                     "砍树、踩草、烧雪，都留在史册的「其他住户」一节里（Gibson & Brits：我们没法替植物说话）。"
                     "这一层也由画面承担：火光掠过砖缝与地面时，巷子具有可感的厚度。")

# ---- 贡献页：加一条多物种 ----
contrib = slides[9]
for b in contrib["blocks"]:
    if b.get("type") == "cols" and b["cols"] and b["cols"][0]["title"] == "贡献三条":
        b["cols"][0]["title"] = "贡献四条"
        b["cols"][0]["items"].append(
            "把草木写成可被史事改动的对象，而不是拟人化的声音：1958 砍树、打鼠踩草（Gibson & Brits）"
        )
        break

P.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
print("slides.json updated with the multispecies layer")
