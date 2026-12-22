from pathlib import Path

p = Path(__file__).resolve().parents[2] / "final project" / "陋巷纪年" / "paper" / "build_paper_docx.py"
t = p.read_text(encoding="utf-8")
old = "r = p.add_run(clean(abstract).strip())"
new = 'r = p.add_run(clean(abstract).replace("noindent", "").strip())'
if old in t:
    p.write_text(t.replace(old, new, 1), encoding="utf-8")
    print("patched abstract")
elif new in t:
    print("already patched")
else:
    print("anchor not found")
