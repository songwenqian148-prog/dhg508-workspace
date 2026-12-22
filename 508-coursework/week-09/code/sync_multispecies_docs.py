"""Link the multispecies note from README and add it to the week-9 check."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# README
p = ROOT / "README.md"
t = p.read_text(encoding="utf-8")
if "multispecies-pass.md" not in t:
    anchor = "| [research/content-pass.md](research/content-pass.md) |"
    add = ("| [research/multispecies-pass.md](research/multispecies-pass.md) | 多物种与植物视角：读了什么、"
           "游戏里怎么做（含实测与复核命令） |\n")
    t = t.replace(anchor, add + anchor, 1)
    p.write_text(t, encoding="utf-8", newline="")
    print("readme linked")
else:
    print("readme already linked")

# check script
p = ROOT / "code" / "check_week9.mjs"
t = p.read_text(encoding="utf-8")
if "multispecies-pass.md" not in t:
    t = t.replace("'research/content-pass.md', 'research/graphics-pass.md',",
                  "'research/content-pass.md', 'research/graphics-pass.md', 'research/multispecies-pass.md',")
    t = t.replace("'generated/codex-unseen.png',", "'generated/codex-unseen.png', 'generated/neighbours.png',")
    p.write_text(t, encoding="utf-8", newline="")
    print("check updated")
else:
    print("check already updated")
