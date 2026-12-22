"""Inline every <script src> of 《陋巷纪年》 into one HTML file for static hosting.

    python week-09/code/build_game_single.py

Source : final project/陋巷纪年/index.html
Output : week-09/deploy/louxiang/index.html
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
SRC = ROOT / "final project" / "陋巷纪年"
OUT_DIR = ROOT / "week-09" / "deploy" / "louxiang"
OUT = OUT_DIR / "index.html"

TAG = re.compile(r'<script src="([^"]+)"></script>')


def main() -> int:
    html = (SRC / "index.html").read_text(encoding="utf-8")
    parts: list[str] = []
    last = 0
    count = 0
    inlined = 0
    for m in TAG.finditer(html):
        parts.append(html[last:m.start()])
        rel = m.group(1)
        path = SRC / rel
        if not path.exists():
            parts.append(m.group(0))
            last = m.end()
            continue
        code = path.read_text(encoding="utf-8")
        if "</script" in code:
            code = code.replace("</script", "<\\/script")
        parts.append("<script>\n" + code + "\n</script>")
        count += 1
        inlined += len(code)
        last = m.end()
    parts.append(html[last:])
    out = "".join(parts)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT.write_text(out, encoding="utf-8", newline="")
    print(f"scripts inlined: {count}")
    print(f"output: {OUT}  ({OUT.stat().st_size / 1024:.0f} KB, js {inlined / 1024:.0f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
