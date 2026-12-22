from pathlib import Path

p = Path(r"G:\workspeace\dhg508-workspace\508-coursework\final project\陋巷纪年\index.html")
t = p.read_text(encoding="utf-8")
old = """  <div class="note">
    这一章依据《明史·五行志》《明通鉴》《中国抗疫简史》与曹树基相关研究；
    游戏里只给老鼠看见的部分，史实与争论放在游戏的「案卷」文档里，不在画面里解释。
  </div>"""
new = """  <div class="note">
    <b>About.</b> 1640 年京师大疫：《明史·五行志》记「京师大疫，自二月至九月」。游戏中的史事、推断与虚构分别标为「据 / 推断 / 设」（见 claims.json），碎片、台词与判词属设计性重构。
    AI 工具：DeepSeek Chat 经 Cloudflare Worker 生成部分路人台词、推测与判词（/api/npc、/api/judge、/api/reconstruct、/api/speculate），并用于代码编写；所有 AI 文本均标为推测或杜撰，且均有本地回落。
  </div>"""
if new in t:
    print("already")
elif old in t:
    p.write_text(t.replace(old, new, 1), encoding="utf-8")
    print("about note replaced")
else:
    print("anchor missing")
