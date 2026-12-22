"""Wire quest consequences into the systems they touch (all six companions)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = ROOT.parent / "final project" / "陋巷纪年"


def patch(path: Path, old: str, new: str, label: str) -> None:
    t = path.read_text(encoding="utf-8")
    if new.strip() and new.strip() in t:
        print(f"  already: {label}")
        return
    if old not in t:
        print(f"  MISS: {label}")
        return
    path.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print(f"  ok: {label}")


# 1) 支线奖励落地：flags + 具体后果
p = GAME / "js" / "game" / "companion.js"
patch(
    p,
    "function completeCompanionQuest() {",
    """let questFlags = {};
let questLog = [];

function applyQuestReward(id) {
  questFlags[id] = true;
  if (id === 'song') {
    // 阿六告诉你哪儿有粮：附近空地补三格粮
    let n = 0;
    for (let i = 0; i < NT && n < 3; i++) {
      if (map[i] !== T.GROUND) continue;
      const x = i % W, y = (i / W) | 0;
      if (Math.hypot(x - companion.x, y - companion.z) > 7) continue;
      setT(x, y, T.FOOD);
      if (typeof tileAmt !== 'undefined') tileAmt[i] = 3;
      n++;
    }
    if (n) { worldDirty = true; toast('阿六朝巷子那头努了努嘴——三处粮。', 'good'); }
  } else if (id === 'plague1347') {
    toast('老聂告诉你哪几户的门不能靠近。', 'good');
  } else if (id === 'ming1640') {
    toast('陈三把更点教给了你：夜里走得轻一点。', 'good');
  } else if (id === 'manchuria1910') {
    toast('王二让出背风的一角：靠着他，冻得慢。', 'good');
  } else if (id === 'sparrows1958') {
    toast('老周教你怎么在洞里屏住气。', 'good');
  } else if (id === 'covid2020') {
    toast('阿海分了半条毯子：怀里的东西不容易坏。', 'good');
  }
}

function completeCompanionQuest() {""",
    "quest reward scaffolding",
)

patch(
    p,
    """  companion.trust = Math.min(100, companion.trust + 18);
  toast(companion.name + '：' + q.def.done, 'good');""",
    """  companion.trust = Math.min(100, companion.trust + 18);
  applyQuestReward(companion.id);
  questLog.push({ id: companion.id, name: companion.name, title: q.def.title, year: currentYear() });
  toast(companion.name + '：' + q.def.done, 'good');""",
    "quest completion applies reward + log",
)

# 2) 1958 躲藏支线：锣声里藏住的那一刻单独记一笔
p = GAME / "js" / "game" / "era-rules.js"
patch(
    p,
    """      if (hidden) {
        eraSweep = 0;""",
    """      if (hidden) {
        if (typeof sweepHidden !== 'undefined') sweepHidden = true;
        eraSweep = 0;""",
    "1958 hide flag",
)
patch(
    p,
    "let eraSweep = 0;       // 锣声剩余秒数",
    "let eraSweep = 0;       // 锣声剩余秒数\nlet sweepHidden = false; // 这一轮锣声里有没有藏住",
    "1958 hide flag declaration",
)

# 3) 支线后果：瘟疫慢一点 / 夜里更轻 / 藏得更深 / 靠着他暖 / 粮坏得慢
p = GAME / "js" / "game" / "impact.js"
patch(
    p,
    "impact.plague += 0.08 * Math.min(near, 3) * dt;",
    "impact.plague += 0.08 * Math.min(near, 3) * dt * (typeof questFlags !== 'undefined' && questFlags.plague1347 ? 0.7 : 1);",
    "plague slow",
)

p = GAME / "js" / "game" / "player.js"
patch(
    p,
    """  if (isNight) r *= 0.72;""",
    """  if (isNight) r *= (typeof questFlags !== 'undefined' && questFlags.ming1640) ? 0.58 : 0.72;
  if (player.hidden && typeof questFlags !== 'undefined' && questFlags.sparrows1958) r *= 0.65;""",
    "night stealth + hide better",
)

p = GAME / "js" / "game" / "era-rules.js"
patch(
    p,
    """    if (!inNest && !nearFire) {""",
    """    const nearWang = companion && Math.hypot(player.x - (companion.x + 0.5), player.z - (companion.z + 0.5)) < 3
      && typeof questFlags !== 'undefined' && questFlags.manchuria1910;
    if (!inNest && !nearFire && !nearWang) {""",
    "warm spot",
)
patch(
    p,
    "      eraTimer = rand(18, 26);\n      if (eatOneFoodNear(player.x, player.z, 9, T.EMPTY)) {",
    "      eraTimer = rand(18, 26) * ((typeof questFlags !== 'undefined' && questFlags.covid2020) ? 1.6 : 1);\n      if (eatOneFoodNear(player.x, player.z, 9, T.EMPTY)) {",
    "food spoils slower",
)

# 4) 躲藏支线改为看 sweepHidden
p = GAME / "js" / "game" / "companion.js"
patch(
    p,
    "else if (q.def.type === 'hide') { if (typeof eraSweep !== 'undefined' && eraSweep > 0 && player.hidden) q.progress = 1; }",
    "else if (q.def.type === 'hide') { if (typeof sweepHidden !== 'undefined' && sweepHidden) q.progress = 1; }",
    "hide quest uses flag",
)

print("done")
