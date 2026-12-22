"""Second density pass: bigger type, tighter empty space."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

BUILD = [
    ("p{font-size:16.6px;line-height:1.74", "p{font-size:18px;line-height:1.78"),
    (".q p{margin-top:5px;font-size:15.6px}", ".q p{margin-top:6px;font-size:16.8px}"),
    (".card li{font-size:14.6px;line-height:1.7", ".card li{font-size:15.6px;line-height:1.74"),
    ("table{width:100%;border-collapse:collapse;font-size:14.1px}", "table{width:100%;border-collapse:collapse;font-size:15px}"),
    ("font-size:15.4px;line-height:1.6}", "font-size:16.6px;line-height:1.64}"),
    ("p.note{font-size:13.6px", "p.note{font-size:14.2px"),
    ("h1{font-size:40px", "h1{font-size:42px"),
    (".card h3{font-size:14.5px", ".card h3{font-size:15.6px"),
    (".q b{font-size:14px", ".q b{font-size:15px"),
    ("th,td{border-bottom:1px solid #2b2318;padding:5px 7px", "th,td{border-bottom:1px solid #2b2318;padding:6px 8px"),
]

CSS = [
    ("p { font-size: 16.6px; line-height: 1.74;", "p { font-size: 18px; line-height: 1.78;"),
    (".q p { margin-top: 5px; font-size: 15.6px; }", ".q p { margin-top: 6px; font-size: 16.8px; }"),
    (".card li { font-size: 14.6px; line-height: 1.7;", ".card li { font-size: 15.6px; line-height: 1.74;"),
    ("font-size: 14.1px; }", "font-size: 15px; }"),
    ("font-size: 15.4px;", "font-size: 16.6px;"),
    ("p.note { font-size: 13.6px;", "p.note { font-size: 14.2px;"),
    ("h1 { font-size: 40px;", "h1 { font-size: 42px;"),
    (".card h3 { font-size: 14.5px;", ".card h3 { font-size: 15.6px;"),
    (".q b { font-size: 14px;", ".q b { font-size: 15px;"),
    ("padding: 5px 7px;", "padding: 6px 8px;"),
]


def apply(path: Path, subs) -> None:
    t = path.read_text(encoding="utf-8")
    for a, b in subs:
        if a in t:
            t = t.replace(a, b, 1)
        else:
            print("  miss:", a[:52])
    path.write_text(t, encoding="utf-8", newline="")
    print("patched", path.relative_to(ROOT))


apply(ROOT / "code" / "build_deck.py", BUILD)
apply(ROOT / "presentation" / "react" / "src" / "style.css", CSS)
