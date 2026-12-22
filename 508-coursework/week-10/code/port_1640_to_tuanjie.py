"""Port the 1640 chapter content into the Tuanjie/Unity project."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GAME = ROOT / "final project" / "陋巷纪年"
UNITY = ROOT / "final project" / "陋巷纪年-unity"

js = (GAME / "js" / "data" / "fragments.js").read_text(encoding="utf-8")

frag_block = js[js.index("const FRAGMENTS"):js.index("const HYPOTHESES")]
frags = []
for m in re.finditer(r"\{[^{}]*id: '(f\d+)'[^{}]*\}", frag_block):
    obj = m.group(0)
    def get(key):
        mm = re.search(key + r":\s*'([^']*)'", obj)
        return mm.group(1) if mm else ""
    sup = re.search(r"supports:\s*\[([^\]]*)\]", obj)
    supports = re.findall(r"'([^']+)'", sup.group(1)) if sup else []
    frags.append({
        "id": get("id"), "name": get("name"), "from": get("from"),
        "sense": get("sense"), "note": get("note"), "supports": supports,
    })

hyp_block = js[js.index("const HYPOTHESES"):]
hyps = []
for m in re.finditer(r"\{[^{}]*id: '(h\d+)'[^{}]*\}", hyp_block):
    obj = m.group(0)
    hid = re.search(r"id:\s*'(h\d+)'", obj).group(1)
    title = re.search(r"title:\s*'([^']*)'", obj).group(1)
    need = int(re.search(r"need:\s*(\d+)", obj).group(1))
    src = re.search(r"sources:\s*\[([^\]]*)\]", obj)
    sources = re.findall(r"'([^']+)'", src.group(1)) if src else []
    hyps.append({"id": hid, "title": title, "need": need, "sources": sources})

print("fragments:", len(frags), "hypotheses:", len(hyps))
(UNITY / "Assets" / "Resources" / "Data" / "fragments.json").write_text(
    json.dumps({"fragments": frags}, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
(UNITY / "Assets" / "Resources" / "Data" / "hypotheses.json").write_text(
    json.dumps({"hypotheses": hyps}, ensure_ascii=False, indent=2), encoding="utf-8", newline="")

# GameBootstrap：读 hypotheses.json，兜底也换成 1640
p = UNITY / "Assets" / "Scripts" / "Runtime" / "GameBootstrap.cs"
t = p.read_text(encoding="utf-8")

old_fallback = '''            // 说法表先写在代码里；以后可以换成 Resources/Data/hypotheses.json
            _hypotheses.Add(new Hypothesis { id = "h1", title = "史记：屠岸贾灭赵，程婴藏孤", need = 3, sources = new List<string> { "史官", "军中", "家臣" } });
            _hypotheses.Add(new Hypothesis { id = "h2", title = "左传：庄姬诬告，没有孤儿", need = 3, sources = new List<string> { "后宫", "史官", "市井" } });
            _hypotheses.Add(new Hypothesis { id = "h3", title = "杂剧：药箱藏婴，程婴献子", need = 3, sources = new List<string> { "宫门", "下宫", "戏班" } });
            _hypotheses.Add(new Hypothesis { id = "h4", title = "没有孤儿：赵武是另一支", need = 3, sources = new List<string> { "市井", "乱葬", "空棺" } });'''
new_fallback = '''            var hypAsset = Resources.Load<TextAsset>("Data/hypotheses");
            if (hypAsset != null)
            {
                var table = JsonUtility.FromJson<HypothesisTable>(hypAsset.text);
                if (table != null && table.hypotheses != null) _hypotheses.AddRange(table.hypotheses);
            }

            // 兜底：1640 的四种说法
            if (_hypotheses.Count == 0)
            {
                _hypotheses.Add(new Hypothesis { id = "h1", title = "是「戾气」从口鼻进来的", need = 3, sources = new List<string> { "太医院抄本", "官府", "传教士", "寺里和尚" } });
                _hypotheses.Add(new Hypothesis { id = "h2", title = "是老鼠带来的", need = 3, sources = new List<string> { "巷子", "粮行", "街口", "官差" } });
                _hypotheses.Add(new Hypothesis { id = "h3", title = "是水的问题", need = 3, sources = new List<string> { "邻家妇人", "粮行", "官差", "官府" } });
                _hypotheses.Add(new Hypothesis { id = "h4", title = "是天谴，瘟神在收人", need = 3, sources = new List<string> { "街口", "更夫", "寺里和尚", "官差" } });
            }'''

if old_fallback in t:
    t = t.replace(old_fallback, new_fallback, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("GameBootstrap updated")
else:
    print("fallback block not found (maybe already updated)")

# 标题与 README
r = UNITY / "README.md"
t = r.read_text(encoding="utf-8")
t = t.replace("# 陋巷纪年 · Unreal Engine 5 版（核心逻辑）", "# 陋巷纪年 · 团结引擎版（原型）")
r.write_text(t, encoding="utf-8", newline="")
print("done")
