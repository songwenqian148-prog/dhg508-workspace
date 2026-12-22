from pathlib import Path

files = [
    "tests/unit/history.spec.js",
    "tests/unit/structure.spec.js",
    "tests/unit/feedback.spec.js",
]
old = "const ROOT = join(HERE, '..', '..');"
new = "const ROOT = join(HERE, '..', '..', '..');"
root = Path(__file__).resolve().parent
for f in files:
    p = root / f
    t = p.read_text(encoding="utf-8")
    if old in t:
        p.write_text(t.replace(old, new), encoding="utf-8", newline="")
        print("patched", f)
    else:
        print("already", f)
