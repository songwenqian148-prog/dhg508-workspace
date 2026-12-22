"""Swap the chapter to 赵氏孤儿 (下宫之难, 583 BC): era, NPCs, fragments, rules, claims."""

import json
from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


def w(rel, text):
    p = GAME / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8", newline="")
    print("wrote", rel)


def patch(rel, old, new, label):
    p = GAME / rel
    t = p.read_text(encoding="utf-8")
    if new in t:
        print("  already:", label)
        return
    if old not in t:
        print("  MISS:", label)
        return
    p.write_text(t.replace(old, new, 1), encoding="utf-8", newline="")
    print("  ok:", label)


# ---------- 1) 新纪元 ----------
w("js/data/era-7-zhaoshi.js", """'use strict';
/* =========================================================================
   旁证 · data/纪元 · 下宫之难（公元前 583 · 晋国）
   蓝本：赵氏孤儿。史记 / 左传 / 杂剧三说互相打架，没有同时代实物。
   ========================================================================= */
ERAS.push(
  {
    id: 'zhaoshi', numeral: '一', name: '下宫之难', year: -583, ypd: 1,
    sub: '公元前 583 · 晋国', tag: '一桩没有人能证实的灭族',
    ground: 'soil', fog: '#5a5044', fogD: 0.022, sky: '#cdbfa4', gnd: '#3a3026',
    windowColor: '#e0a24a', groundTint: '#efe4cc',
    pal: {
      ground: ['#8a7a5e', '#847458', '#8f7f63', '#7f7054'],
      dirt: ['#6a5a44', '#5e503c'],
      wall: ['#8a7a60', '#7c6c54', '#96866c'],
      wood: ['#5e4632', '#523c2a'],
      food: ['#b8a05a', '#aa9250'],
      water: ['#46545e', '#3c4a54'],
      paddy: ['#4f6a4a'], rubble: ['#6f665c', '#655c52'],
      fire: ['#ff8a3c', '#ffb066'], toxic: ['#7fae4a'], poison: ['#c8483c'],
      corpse: ['#9a968a', '#8e8a7e'], trap: ['#8a6138'], pipe: ['#6a7078'],
      nest: ['#453c2e'], leaf: ['#6a6a44', '#5c5c3a', '#7a7a4a'],
      trunk: ['#5a4632'], roof: ['#68655e', '#74716a'],
      crate: ['#7a5c3a'], barrier: ['#6a5a44'], cloth: ['#c8c0b0', '#a8a090']
    },
    humans: { officer: 2, soldier: 2, porter: 2, monk: 1 }, cats: 2, mechs: 0, sonics: 0,
    foods: 10, waters: 4, dirt: 8, corpses: 4, traps: 0, poisons: 0, trees: 4, crates: 5, barriers: 0,
    goals: { witness: 3, store: 6, level: 2, pups: 1 }, migCost: 6,
    outro: '这一章没有真相。鼠只记得：下宫的火、药箱里的婴儿、和一个十五年后才敢回家的人。',
    facts: [
      '《史记·赵世家》：屠岸贾灭赵氏，程婴、公孙杵臼藏孤，程婴献子，十五年后赵武复仇。',
      '《左传·成公八年》：赵庄姬与赵婴齐私通，谮赵同、赵括，晋景公灭赵氏；无屠岸贾，无救孤。',
      '元·纪君祥《赵氏孤儿》：公主托孤、韩厥放行、药箱藏婴、程婴献子。',
      '三种说法都有出处，却没有一件同时代的实物能证明婴儿被换过。'
    ],
    events: [
      {
        id: 'xiaGong', title: '下宫之火', when: '公元前 583 · 下宫', dur: 44, at: 14,
        fact: '《史记·赵世家》记屠岸贾灭赵氏；《左传》记晋景公灭赵同、赵括。',
        line: '墙里塞满了写着字的帛，火从西边烧过来。',
        fx: 'corpses',
        pov: '夜里先亮起来的是西边的天，然后才是热。墙缝里有帛，一股旧墨味，软，正好垫窝。人往外跑；它往里跑。'
      },
      {
        id: 'zhuangJi', title: '庄姬的告状', when: '同年 · 后宫', dur: 40, at: 52,
        fact: '《左传》记赵庄姬因赵婴齐之事谮赵同、赵括，是灭族的直接起因。',
        line: '宫门开了一条缝，有人递进去一卷东西。',
        fx: 'refugees',
        pov: '一个女人的声音，隔着一道门，说了很久。它只闻到门缝里递出来的帛，新墨，带一点香。'
      },
      {
        id: 'medicineBox', title: '药箱出宫', when: '传说 · 宫门', dur: 42, at: 88,
        fact: '元杂剧《赵氏孤儿》里程婴把婴儿藏在药箱里带出宫，韩厥放行。',
        line: '有人背着一只药箱，箱子里有奶味。',
        fx: 'march',
        pov: '箱子很沉，底下有布，布里有热。守门的人看了一眼，又转过头去。它跟着箱子走了半条街。'
      },
      {
        id: 'return15', title: '十五年后', when: '十五年后 · 晋国', dur: 46, at: 124,
        fact: '《史记》记赵武长大后复仇、赵氏复立；《左传》记赵武复立但无复仇情节。',
        line: '一个年轻人站在烧过的墙前面，墙缝里有鼠窝。',
        fx: 'march',
        pov: '墙还是黑的，缝里有旧纸。那个人伸手进去，掏出一把碎的帛。他看了很久，没有说话。'
      }
    ]
  }
);
""")

# ---------- 2) NPC ----------
patch("js/data/outcasts.js",
      "  covid2020: {",
      """  zhaoshi: {
    name: '程婴', role: '赵氏家仆', kind: 'porter', idle: 'coroner',
    lines: [
      '「你不该在这儿。」',
      '「纸上有字，是不是？别叼走……算了，叼走吧。」',
      '「我连他的名字都不敢念。」'
    ],
    quest: {
      type: 'deliver', need: 3,
      title: '给他三张有字的纸',
      ask: '「有字的纸，换粟。三张。」',
      done: '「够了。你走吧。」',
      reward: '他把粟放在墙根，没有看你。'
    }
  },
  covid2020: {""", "outcast chengying")

patch("js/data/highborn.js",
      "  covid2020: {",
      """  zhaoshi: {
    role: '屠岸贾', title: '晋国大夫', kind: 'officer', idle: 'wave',
    lines: [
      '他下令搜城：赵氏的门客、婴儿、连写字的帛都要。',
      '他不看尸首，只看名册；名册上没有的名字，就当没生过。',
      '他说话很慢，慢得让听的人先怕。'
    ]
  },
  covid2020: {""", "highborn tuan")

# ---------- 3) 规则 ----------
patch("js/game/era-rules.js",
      "  ming1640: '躲开守夜的人',",
      "  ming1640: '躲开守夜的人',\n  zhaoshi: '躲开搜城的人',", "era verb")
patch("js/game/era-rules.js",
      "  eraDetectMul = ERAS[eraIdx].id === 'ming1640' ? 1.32 : 1;",
      "  eraDetectMul = (ERAS[eraIdx].id === 'ming1640' || ERAS[eraIdx].id === 'zhaoshi') ? 1.32 : 1;", "detect mul")
patch("js/game/era-rules.js",
      "  if (id === 'ming1640') {",
      "  if (id === 'ming1640' || id === 'zhaoshi') {", "rules branch")
patch("js/game/era-rules.js",
      "      toast('守夜的人提着灯过去了。', 'warn');",
      "      toast(id === 'zhaoshi' ? '搜城的人过去了，名册翻得哗哗响。' : '守夜的人提着灯过去了。', 'warn');", "rules toast")

# ---------- 4) 碎片 ----------
w("js/data/fragments.js", """'use strict';
/* =========================================================================
   旁证 · data/fragments —— 下宫之难（公元前 583）的碎片与说法

   三种记载互相打架：史记（藏孤复仇）/ 左传（家乱清洗，没有孤儿）/ 元杂剧（药箱换子）。
   鼠不分类，它只把纸叼回来；分类是玩家的事。
   ========================================================================= */
const FRAGMENTS = [
  { id: 'f1', name: '染血的襁褓', from: '下宫', sense: '奶味与铁腥', supports: ['h1', 'h3'], note: '烧焦了一角' },
  { id: 'f2', name: '药箱夹层', from: '宫门', sense: '药味', supports: ['h3'], note: '夹层里有布屑' },
  { id: 'f3', name: '婴儿的指骨', from: '乱葬', sense: '土腥', supports: ['h1', 'h4'], note: '很小，只有一节' },
  { id: 'f4', name: '写「赵」字的竹简', from: '史官', sense: '墨味', supports: ['h1', 'h2'], note: '世系只写到一半' },
  { id: 'f5', name: '盟书残片', from: '家臣', sense: '血与朱砂', supports: ['h1', 'h4'], note: '按过手印' },
  { id: 'f6', name: '捕令', from: '军中', sense: '马汗', supports: ['h1'], note: '「赵氏余孽，藏匿者同罪」' },
  { id: 'f7', name: '庄姬的私信', from: '后宫', sense: '香与墨', supports: ['h2'], note: '字迹很急' },
  { id: 'f8', name: '戏台抄本', from: '戏班', sense: '油彩', supports: ['h3', 'h4'], note: '写着「药箱藏孤」' },
  { id: 'f9', name: '韩厥的符节', from: '宫门', sense: '铜腥', supports: ['h3'], note: '放行用的' },
  { id: 'f10', name: '认亲文书', from: '乡人', sense: '旧纸', supports: ['h2', 'h4'], note: '墨色新旧不一' },
  { id: 'f11', name: '乡人口供', from: '市井', sense: '口水与土', supports: ['h2', 'h4'], note: '三种说法，三种价钱' },
  { id: 'f12', name: '空棺', from: '空棺', sense: '朽木', supports: ['h4'], note: '抬起来是轻的' }
];

const HYPOTHESES = [
  { id: 'h1', title: '史记：屠岸贾灭赵，程婴藏孤，十五年后复仇', need: 3, sources: ['史官', '军中', '家臣'] },
  { id: 'h2', title: '左传：庄姬诬告，政治清洗，没有孤儿', need: 3, sources: ['后宫', '史官', '市井'] },
  { id: 'h3', title: '杂剧：药箱藏婴，程婴献子', need: 3, sources: ['宫门', '下宫', '戏班'] },
  { id: 'h4', title: '没有孤儿：赵武是另一支，故事是后人编的', need: 3, sources: ['市井', '乱葬', '空棺'] }
];
""")

# ---------- 5) 加载新纪元 ----------
patch("index.html",
      '<script src="js/data/era-3-ming.js"></script>',
      '<script src="js/data/era-7-zhaoshi.js"></script>', "load zhaoshi era")

# ---------- 6) 主张 ----------
claims_path = Path(__file__).resolve().parents[2] / "week-10" / "data" / "claims.json"
claims = json.loads(claims_path.read_text(encoding="utf-8"))
claims.update({
    "zhaoshi": {"claim": "设", "note": "下宫之难的整体场景为设计性重构。", "src": ""},
    "xiaGong": {"claim": "据", "note": "灭族见《史记·赵世家》，《左传·成公八年》另有起因。", "src": "《史记·赵世家》卷四十三"},
    "zhuangJi": {"claim": "据", "note": "庄姬谮赵氏见《左传·成公八年》。", "src": "《左传·成公八年》（杨伯峻注本，页 840）"},
    "medicineBox": {"claim": "推断", "note": "药箱藏婴出自元杂剧，非史书。", "src": ""},
    "return15": {"claim": "推断", "note": "赵武复立有记载，具体年数与复仇情节为推定。", "src": ""}
})
claims_path.write_text(json.dumps(claims, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
print("claims updated")
print("done")
