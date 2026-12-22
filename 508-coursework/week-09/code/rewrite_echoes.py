"""Rewrite the '巷中回声' lines so they carry the visibility thread.

The change comes from de Bondt & Jaffe (2022): what sanitation governance does is
make things unseeable. Each echo should therefore register *being seen* or *being
hidden* — lights sweeping the wall foot, holes being plugged, boxes placed on the
routes the rats use — while staying in the rat's sensory register (light, smell,
sound) and keeping the historical facts of the threshold.

    python code/rewrite_echoes.py
"""
from pathlib import Path

TARGET = (Path(__file__).resolve().parent.parent.parent / "final project"
          / "陋巷纪年" / "js" / "game" / "impact.js")

REPLACEMENTS = {
    # grain
    "粮仓的木板被啃穿了一个洞。有人抱着空袋子在门口坐了很久。":
        "粮仓的木板被啃穿了一个洞。有人在门口蹲了很久，一遍遍数袋子。",
    "巷子里多了铁夹子。夜里有人守着粮袋不睡。":
        "巷子里多了铁夹子。夜里有人守着粮袋不睡，灯一直亮到很晚。",
    "巷口抬出一个很轻的人。锅一直是空的。":
        "巷口抬出一个很轻的人。锅空了以后，他们开始翻墙角，一寸一寸地翻。",
    # plague
    "门后的人不再出来。你们在门口闻到甜腥味。":
        "门后的人不再出来。甜腥味从门缝里渗出来，没有人来收，也没有人往里看。",
    "街上的人少了。剩下的把窗钉了起来。":
        "街上的人少了。剩下的把窗钉死，只留一条缝，从缝里往外看。",
    "推车的人从天亮走到天黑。钟一直响。":
        "推车的人从天亮走到天黑。钟一直响，没有人抬头看钟。",
    # water / holes
    "井水有了别的味道。喝过的人捂着肚子蹲下去。":
        "井水有了别的味道。喝过的人捂着肚子蹲下去，蹲在井口边上，看着井口。",
    "有人搬来石板，把井口盖住了。":
        "有人搬来石板，把井口盖住了。你们进去的那条路，没有了。",
    "墙根被掏空了。夜里有一小片墙自己塌了。":
        "墙根被掏空了。夜里有一小片墙自己塌了。第二天有人拿灯照着墙缝，照了很久。",
    # 1347
    "街上出现了嘴像鸟的人。他们走得很慢。":
        "街上出现了嘴像鸟的人。他们走得很慢，眼睛一直在墙根上扫。",
    "抬尸的车堵住了街口。活着的人绕开走。":
        "抬尸的车堵住了街口。活着的人绕开走，没有人往车上多看一眼。",
    # 1640
    "城墙上的兵少了很多。他们靠墙坐着，不动。":
        "城墙上的兵少了很多。他们靠墙坐着，不动，也不看墙根。",
    "城门那边起了火。很多脚从上面踩过去。":
        "城门那边起了火。很多脚从上面踩过去，没有人再管墙角的洞。",
    # 1910
    "街上的人用白布捂住了嘴。他们看你们的眼神变了。":
        "街上的人用白布捂住了嘴。他们看你们的眼神变了——先看洞口，再看你们。",
    "有人钉起了木栏。路被挡住了。":
        "有人钉起了木栏。路被挡住，只留下人走的地方，墙根被压死了。",
    "城外堆起了柴垛。天是亮的，雪是黄的。":
        "城外堆起柴垛。天是亮的，雪是黄的，热得站不住；没有人往城里看。",
    # 1958
    "锣又响了。这次他们先堵洞。":
        "锣又响了。这次他们先堵洞，再翻墙根。",
    "粮仓外多了守夜的人。他们手里有棍子。":
        "粮仓外多了守夜的人。他们手里有棍子，眼睛盯着地面。",
    # 2020
    "墙角多了几只绿色的小盒子，里面是甜的东西。":
        "墙角多了几只绿色的小盒子，甜得不正常。它们被放在你们走过的路上。",
    # song
    "官仓外开始有人巡夜。他们提着灯，一共三个人。":
        "官仓外开始有人巡夜。他们提着灯，照墙根，一共三个人。",
}


def main() -> int:
    text = TARGET.read_text(encoding="utf-8")
    changed = 0
    for old, new in REPLACEMENTS.items():
        if old in text:
            text = text.replace(old, new)
            changed += 1
        else:
            print("not found:", old[:24])
    TARGET.write_text(text, encoding="utf-8", newline="")
    print(f"rewrote {changed}/{len(REPLACEMENTS)} echo lines")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
