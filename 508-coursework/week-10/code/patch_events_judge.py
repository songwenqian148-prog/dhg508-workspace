"""Add 4 events (dingmen/shihui/taiguan/fengxiang) + rat views, and rewrite the judge prompt."""

from pathlib import Path

GAME = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年"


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


# ---------- 1) 事件：4 → 8 ----------
old_anchor = """      {
        id: 'jiashen', title: '甲申之变', when: '1644年3月19日 · 北京', dur: 48, at: 126,"""
new_events = """      {
        id: 'dingmen', title: '钉门', when: '1643年 · 巷子', dur: 40, at: 34,
        fact: '崇祯十六年京师大疫，官差封门隔离；《明史·五行志》只记疫情，不记封门细节。',
        line: '官差用木条把一家人钉在门里。', fx: 'coffins'
      },
      {
        id: 'shihui', title: '撒石灰', when: '1643年 · 街口', dur: 40, at: 70,
        fact: '明末京师用石灰、雄黄等物防疫；具体做法见地方志与笔记，正史不载。',
        line: '有人沿街撒白灰，呛得人睁不开眼。', fx: 'corpses'
      },
      {
        id: 'taiguan', title: '抬棺', when: '1644年 · 城门', dur: 44, at: 108,
        fact: '《明史·五行志》记京师「死亡枕藉，十室九空」；抬棺细节为设计性重构。',
        line: '四个人抬一口薄棺，走到一半就放下了。', fx: 'coffins'
      },
      {
        id: 'fengxiang', title: '封巷', when: '1644年 · 巷口', dur: 40, at: 144,
        fact: '崇祯末年京师多次戒严、封巷；具体时间与范围无同时代清单。',
        line: '巷口立了栅栏，只许进不许出。', fx: 'siege'
      },
      {
        id: 'jiashen', title: '甲申之变', when: '1644年3月19日 · 北京', dur: 48, at: 126,"""
patch("js/data/era-3-ming.js", old_anchor, new_events, "events 8")

# ---------- 2) 鼠目所见：新增 4 条 ----------
old_views = """  jiashen: {"""
new_views = """  dingmen: {
    name: '门被钉死了',
    text: '木条一根一根钉上去，声音很闷。门里有人拍门，后来不拍了。它从门缝里进去，又从门缝里出来，嘴里叼着半张写了字的纸。'
  },
  shihui: {
    name: '白灰撒了满街',
    text: '有人挑着担子，把白色的粉撒在墙根和门口。呛，辣眼睛。它打了一个喷嚏，跑开，又回来——白灰底下有粮食的味道。'
  },
  taiguan: {
    name: '棺材很轻',
    text: '四个人抬一口薄棺，走到巷口就放下了。棺材很轻，轻得不像装了人。他们喘气，说话，谁也不看谁。'
  },
  fengxiang: {
    name: '巷口立了栅栏',
    text: '木头栅栏立在巷口，只许进，不许出。它从栅栏缝里钻过去，回头看了一眼：里面的人隔着木头往外看。'
  },
  jiashen: {"""
patch("js/data/rat-views.js", old_views, new_views, "rat views 4")

# ---------- 3) 判词：六段 → 一章 ----------
server = Path(__file__).resolve().parents[2] / "week-09" / "code" / "judge_server.py"
t = server.read_text(encoding="utf-8")
old = "'给你一份「鼠生记录」：一只鼠（或它的族群）在六段中国城市史里的经历。'"
new = "'给你一份「鼠生记录」：一只鼠（或它的族群）在**一章**中国城市史（1640 京师大疫）里的经历。'"
if old in t:
    t = t.replace(old, new, 1)
    server.write_text(t, encoding="utf-8", newline="")
    print("  ok: server judge prompt")
else:
    print("  MISS: server prompt")

worker = Path(__file__).resolve().parents[2] / "week-09" / "deploy" / "louxiang-worker" / "src" / "worker.js"
t = worker.read_text(encoding="utf-8")
old = "'给你一份「鼠生记录」：一只鼠（或它的族群）在六段中国城市史里的经历。',"
new = "'给你一份「鼠生记录」：一只鼠（或它的族群）在**一章**中国城市史（1640 京师大疫）里的经历。',"
if old in t:
    t = t.replace(old, new, 1)
    worker.write_text(t, encoding="utf-8", newline="")
    print("  ok: worker judge prompt")
else:
    print("  MISS: worker prompt")

print("done")
