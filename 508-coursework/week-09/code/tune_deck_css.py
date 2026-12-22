"""Bump the deck's typographic density (both generators)."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

SUB_BUILD = [
    ("p{font-size:15.5px;line-height:1.72", "p{font-size:16.6px;line-height:1.74"),
    (".q p{margin-top:4px;font-size:14.6px}", ".q p{margin-top:5px;font-size:15.6px}"),
    (".card li{font-size:13.6px;line-height:1.66", ".card li{font-size:14.6px;line-height:1.7"),
    ("table{width:100%;border-collapse:collapse;font-size:13.4px}", "table{width:100%;border-collapse:collapse;font-size:14.1px}"),
    ("blockquote{border-left:2px solid var(--red);padding:6px 0 6px 12px;color:#f0e4cb;\n  font-size:14.6px", "blockquote{border-left:2px solid var(--red);padding:7px 0 7px 12px;color:#f0e4cb;\n  font-size:15.4px"),
    ("p.note{font-size:13px", "p.note{font-size:13.6px"),
    (".shot img{max-height:250px", ".shot img{max-height:232px"),
    (".slide{position:absolute;inset:0;padding:40px 56px 52px;display:none;flex-direction:column;gap:12px;",
     ".slide{position:absolute;inset:0;padding:38px 54px 50px;display:none;flex-direction:column;gap:14px;"),
]

SUB_CSS = [
    ("p { font-size: 15.5px; line-height: 1.72;", "p { font-size: 16.6px; line-height: 1.74;"),
    (".q p { margin-top: 4px; font-size: 14.6px; }", ".q p { margin-top: 5px; font-size: 15.6px; }"),
    (".card li { font-size: 13.6px; line-height: 1.66;", ".card li { font-size: 14.6px; line-height: 1.7;"),
    ("table { width: 100%; border-collapse: collapse; font-size: 13.4px; }",
     "table { width: 100%; border-collapse: collapse; font-size: 14.1px; }"),
    ("blockquote { border-left: 2px solid var(--red); padding: 6px 0 6px 12px; color: #f0e4cb;\n  font-size: 14.6px;",
     "blockquote { border-left: 2px solid var(--red); padding: 7px 0 7px 12px; color: #f0e4cb;\n  font-size: 15.4px;"),
    ("p.note { font-size: 13px;", "p.note { font-size: 13.6px;"),
    (".shot img { max-height: 250px;", ".shot img { max-height: 232px;"),
    ("position: absolute; inset: 0; padding: 40px 56px 52px;", "position: absolute; inset: 0; padding: 38px 54px 50px;"),
]


def apply(path: Path, subs) -> None:
    t = path.read_text(encoding="utf-8")
    for a, b in subs:
        if a in t:
            t = t.replace(a, b)
        else:
            print("  miss:", a[:48].replace("\n", "\\n"))
    path.write_text(t, encoding="utf-8", newline="")
    print("patched", path.relative_to(ROOT))


apply(ROOT / "code" / "build_deck.py", SUB_BUILD)
apply(ROOT / "presentation" / "react" / "src" / "style.css", SUB_CSS)
