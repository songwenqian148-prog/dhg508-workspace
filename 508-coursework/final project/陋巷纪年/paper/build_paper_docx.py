"""Build a DOCX mirror of main.tex for PDF rendering.

The .tex remains the canonical source for Overleaf (XeLaTeX + biber).
This script converts the same prose to DOCX so a PDF can be produced locally
without a TeX distribution.
"""
import csv
import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Pt, Cm, RGBColor

HERE = Path(__file__).resolve().parent
tex = (HERE / "main.tex").read_text(encoding="utf-8")

# ---------------- extract parts ----------------
m = re.search(r"\\title\{(.*?)\}\s*\\author\{(.*?)\}\s*\\date\{([^}]*)\}", tex, re.S)
title_raw, author_raw, date_raw = m.group(1), m.group(2), m.group(3)
abstract = re.search(r"\\begin\{abstract\}(.*?)\\end\{abstract\}", tex, re.S).group(1)

body = tex.split("\\onehalfspacing", 1)[1]
body = body.split("\\section{Historical Question and Medium}", 1)[1]
body = "\\section{Historical Question and Medium}" + body
body = body.split("\\singlespacing\n\\printbibliography", 1)[0]
body = body.replace("\\begin{figure}[htbp]", "").replace("\\end{figure}", "")
# drop the figure block entirely
body = re.sub(r"\\centering\s*\\includegraphics.*?\\label\{fig:schematic\}", "", body, flags=re.S)

CITE = {
    "mingshi1974": "Ming shi 1974",
    "cao1997plague": "Cao 1997",
    "wu1642wenyi": "Wu 1642",
    "deBondt2022": "de Bondt and Jaffe 2022",
    "rees2017": "Rees 2017",
    "vandewalle2023animus": "Vandewalle et al. 2023",
}


def clean(s: str) -> str:
    s = s.replace("\\emph{", "{").replace("\\textbf{", "{").replace("\\texttt{", "{")
    # braces from those commands remain; remove generic grouping braces later
    s = re.sub(r"\\autocite(?:\[([^\]]*)\])?\{([^}]+)\}",
               lambda mm: "(" + CITE.get(mm.group(2), mm.group(2)) + ((", " + mm.group(1)) if mm.group(1) else "") + ")", s)
    s = re.sub(r"\\footnote\{", " (", s)
    s = re.sub(r"\\url\{([^}]*)\}", r"\1", s)
    s = re.sub(r"\\ref\{[^}]*\}", "1", s)
    s = s.replace("~", " ")
    s = s.replace("``", "\u201c").replace("''", "\u201d")
    s = s.replace("---", "\u2014").replace("--", "\u2013")
    s = s.replace("\\%", "%").replace("\\&", "&").replace("\\$", "$").replace("\\_", "_")
    s = s.replace("{", "").replace("}", "")
    s = s.replace("\\", "")
    return s


def add_para(doc, text, size=11.5, after=5, bold=False, italic=False, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    if align:
        p.alignment = align
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    r.font.name = "Times New Roman"
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "SimSun")
    return p


doc = Document()
sec = doc.sections[0]
sec.page_width = Cm(21.0)
sec.page_height = Cm(29.7)
sec.top_margin = Cm(2.2)
sec.bottom_margin = Cm(2.0)
sec.left_margin = Cm(2.3)
sec.right_margin = Cm(2.3)

st = doc.styles["Normal"]
st.font.name = "Times New Roman"
st.font.size = Pt(11.5)
st.element.rPr.rFonts.set(qn("w:eastAsia"), "SimSun")
st.paragraph_format.space_after = Pt(5)
st.paragraph_format.line_spacing = 1.16

# title block
add_para(doc, "Louxiang Chronicles: A Rat's Chapter in 1640", size=17, bold=True, after=2, align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, "Design Rationale, Evidence Boundaries, and Post-Mortem", size=12, italic=True, after=4, align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, "Wenqian Song · Lingnan University · DHG508 Critical Digital History", size=9.5, after=1, align=WD_ALIGN_PARAGRAPH.CENTER)
add_para(doc, "Live: https://louxiang.louxiang.workers.dev · Repo: https://github.com/songwenqian148-prog/dhg508-workspace · December 2026", size=9, after=8, align=WD_ALIGN_PARAGRAPH.CENTER)

# abstract
p = doc.add_paragraph()
p.paragraph_format.space_after = Pt(6)
r = p.add_run(clean(abstract).replace("noindent", "").strip())
r.font.size = Pt(9.5)
r.italic = True
r.font.name = "Times New Roman"
r._element.rPr.rFonts.set(qn("w:eastAsia"), "SimSun")

# split sections
parts = re.split(r"\\section\{([^}]*)\}", body)
# parts[0] is junk before first section
for i in range(1, len(parts), 2):
    heading = clean(parts[i])
    content = parts[i + 1]
    # remove table/figure environments and insert placeholders later
    content = re.sub(r"\\begin\{table\}.*?\\end\{table\}", "\n[[EVIDENCE_TABLE]]\n", content, flags=re.S)
    if i == 1:
        pass
    h = doc.add_paragraph()
    h.paragraph_format.space_before = Pt(8)
    h.paragraph_format.space_after = Pt(3)
    hr = h.add_run(heading)
    hr.bold = True
    hr.font.size = Pt(13)
    hr.font.color.rgb = RGBColor(0x5A, 0x3D, 0x1E)

    for block in content.split("\n\n"):
        block = block.strip()
        if not block:
            continue
        if "[[EVIDENCE_TABLE]]" in block:
            # schematic after section 3 only
            if heading.startswith("Architecture"):
                doc.add_picture(str(HERE / "schematic.png"), width=Cm(16.2))
                cap = add_para(doc, "Figure 1. Louxiang Chronicles: data, rules, AI layer, interface, and feedback loops.", size=8.5, italic=True, after=8, align=WD_ALIGN_PARAGRAPH.CENTER)
            if heading.startswith("Evidence"):
                with (HERE / "evidence.csv").open(newline="", encoding="utf-8") as f:
                    rows = list(csv.DictReader(f))
                cols = ["claim", "evidence", "locator", "level", "limit"]
                t = doc.add_table(rows=1, cols=5)
                t.style = "Table Grid"
                widths = [Cm(4.6), Cm(3.2), Cm(2.4), Cm(1.2), Cm(4.6)]
                for j, c in enumerate(cols):
                    cell = t.rows[0].cells[j]
                    cell.text = ""
                    rr = cell.paragraphs[0].add_run(c.upper())
                    rr.bold = True
                    rr.font.size = Pt(8)
                for row in rows:
                    cells = t.add_row().cells
                    for j, c in enumerate(cols):
                        cells[j].text = ""
                        rr = cells[j].paragraphs[0].add_run(row[c])
                        rr.font.size = Pt(8)
                        rr.font.name = "Times New Roman"
                        rr._element.rPr.rFonts.set(qn("w:eastAsia"), "SimSun")
                add_para(doc, "Table 1. Claims and design elements with locators, evidence tiers (ju documented, tuiduan inferred, she invented), and limits.", size=8, italic=True, after=6)
                add_para(doc, "Table generated from evidence.csv by make_evidence_table.py.", size=9)
            continue
        # enumerate in post-mortem
        if "\\begin{enumerate}" in block:
            block = block.replace("\\begin{enumerate}", "").replace("\\end{enumerate}", "")
            items = re.split(r"\\item", block)
            for it in items[1:]:
                it = " ".join(it.split())
                pp = add_para(doc, "\u2022 " + clean(it), size=11.5, after=3)
            continue
        text = " ".join(block.split())
        add_para(doc, clean(text), size=11.5, after=5)

# bibliography
h = doc.add_paragraph()
h.paragraph_format.space_before = Pt(10)
hr = h.add_run("Bibliography")
hr.bold = True
hr.font.size = Pt(13)
hr.font.color.rgb = RGBColor(0x5A, 0x3D, 0x1E)

refs = [
    "Cao Shuji 曹树基. \u201cShuyi liuxing yu huabei shehui de bianqian (1580\u20131644) 鼠疫流行与华北社会的变迁（1580\u20141644年）.\u201d Lishi yanjiu, no. 1 (1997).",
    "de Bondt, Herre, and Rivke Jaffe. \u201cRats and Sewers: Urban Modernity beyond the Human.\u201d Roadsides 8 (2022): 65\u201371.",
    "Rees, Amanda. \u201cWildlife Agencies: Practice, Intentionality and History in Twentieth-Century Animal Field Studies.\u201d BJHS Themes 2 (2017): 127\u2013149.",
    "Vandewalle, Alexander, Rowan Daneels, Emma Simons, and Steven Malliet. \u201cEnjoying My Time in the Animus: A Quantitative Survey on Perceived Realism and Enjoyment of Historical Video Games.\u201d Games and Culture 18, no. 5 (2023): 643\u2013663.",
    "Wu Youxing 吴有性. Wenyi lun 温疫论. 1642.",
    "Zhang Tingyu 張廷玉 et al. Ming shi 明史. Beijing: Zhonghua shuju, 1974.",
]
for ref in refs:
    add_para(doc, ref, size=9.5, after=3)

out = HERE / "design-paper.docx"
doc.save(out)
print("saved", out)
