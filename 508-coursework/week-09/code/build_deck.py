"""Render presentation/slides.json into the two decks.

    python code/build_deck.py

Writes
    presentation/deck.html            standalone deck (opens from file://)
    presentation/react/src/slides.json  same content for the React version

One source of truth: edit slides.json, re-run this, both decks change together.
"""
from __future__ import annotations

import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PRES = ROOT / "presentation"
SRC = PRES / "slides.json"
OUT_HTML = PRES / "deck.html"
OUT_JSON = PRES / "react" / "src" / "slides.json"


def md(text: str) -> str:
    """Only **bold** and `code` are supported; everything else is escaped."""
    t = html.escape(text, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    return t


def render_block(b: dict) -> str:
    kind = b.get("type")
    if kind == "p":
        return f'<p>{md(b["text"])}</p>'
    if kind == "note":
        return f'<p class="note">{md(b["text"])}</p>'
    if kind == "strip":
        items = "".join(f"<span>{md(i)}</span>" for i in b["items"])
        return f'<div class="strip">{items}</div>'
    if kind == "cols":
        out = []
        for c in b["cols"]:
            items = "".join(f"<li>{md(i)}</li>" for i in c.get("items", []))
            out.append(f'<div class="card"><h3>{md(c["title"])}</h3><ul>{items}</ul></div>')
        return f'<div class="cols c{min(len(out), 3)}">' + "".join(out) + "</div>"
    if kind == "q":
        return (f'<div class="q"><span class="qn">Q{b["n"]}</span>'
                f'<b>{md(b["label"])}</b><p>{md(b["text"])}</p></div>')
    if kind == "quote":
        return f'<blockquote>{md(b["text"])}<em>{md(b.get("src", ""))}</em></blockquote>'
    if kind == "table":
        head = "".join(f"<th>{md(h)}</th>" for h in b["head"])
        rows = "".join("<tr>" + "".join(f"<td>{md(c)}</td>" for c in r) + "</tr>" for r in b["rows"])
        return f'<table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table>'
    if kind == "img":
        return f'<div class="shot"><img src="{b["src"]}" alt="{html.escape(b.get("alt", ""))}"></div>'
    return ""


CSS = """
:root{--ink:#0b0a08;--line:#463a28;--text:#e8dfcc;--dim:#a2957c;--gold:#dcbf80;--red:#c8553f}
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;background:#050403;color:var(--text);overflow:hidden;
  font-family:"Songti SC","STSong","SimSun","Noto Serif SC",serif}
#deck{position:fixed;inset:0}
.slide{position:absolute;inset:0;padding:38px 54px 50px;display:none;flex-direction:column;gap:14px;
  background:radial-gradient(ellipse at 50% 0%,#19140e,#060504 72%)}
.slide.on{display:flex}
.kicker{font-size:12.5px;letter-spacing:.32em;color:var(--gold);opacity:.9}
h1{font-size:42px;font-weight:500;letter-spacing:.1em;color:#f8efdd;line-height:1.25}
.sub{font-size:18px;color:var(--dim);letter-spacing:.06em}
.body{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;overflow:auto}
.body::-webkit-scrollbar{width:6px}.body::-webkit-scrollbar-thumb{background:#3a3020}
p{font-size:18px;line-height:1.78;color:#ded4c1}
p.note{font-size:14.2px;color:#9c8f77;border-left:2px solid #3a3020;padding-left:10px}
b{color:#f6e7c4;font-weight:600}
code{font-family:Consolas,monospace;font-size:13px;color:#b9d0a8}
.strip{display:flex;flex-wrap:wrap;gap:8px}
.strip span{font-size:12.5px;letter-spacing:.08em;color:#d6c7a5;border:1px solid #4b3d27;
  padding:4px 10px;background:rgba(20,16,11,.6)}
.cols{display:grid;gap:12px}
.cols.c2{grid-template-columns:1fr 1fr}
.cols.c3{grid-template-columns:repeat(3,1fr)}
.card{border:1px solid var(--line);background:rgba(19,15,11,.75);padding:11px 13px}
.card h3{font-size:15.6px;color:var(--gold);font-weight:500;letter-spacing:.06em;margin-bottom:5px}
.card ul{padding-left:17px}
.card li{font-size:15.6px;line-height:1.74;color:#d8cdb8;margin:2px 0}
.q{border-left:3px solid var(--gold);background:rgba(24,19,13,.72);padding:8px 12px}
.q .qn{display:inline-block;font-size:11.5px;letter-spacing:.1em;color:#0d0b08;background:var(--gold);
  padding:1px 7px;margin-right:8px}
.q b{font-size:15px;color:var(--gold);font-weight:500;letter-spacing:.06em}
.q p{margin-top:6px;font-size:16.8px}
blockquote{border-left:2px solid var(--red);padding:6px 0 6px 12px;color:#f0e4cb;font-size:14.6px;line-height:1.6}
blockquote em{display:block;margin-top:3px;font-style:normal;font-size:12px;color:var(--dim)}
table{width:100%;border-collapse:collapse;font-size:15px}
th,td{border-bottom:1px solid #2b2318;padding:6px 8px;text-align:left;vertical-align:top;line-height:1.55}
th{color:var(--gold);font-weight:500;font-size:12.5px;letter-spacing:.06em}
td{color:#d7ccb6}
.shot{display:flex;justify-content:center;padding:2px 0}
.shot img{max-height:232px;max-width:100%;border:1px solid var(--line);object-fit:contain}
.bar{position:fixed;left:0;bottom:0;height:3px;background:var(--gold);transition:width .2s}
.pager{position:fixed;right:20px;bottom:12px;font-size:12px;color:var(--dim);letter-spacing:.2em}
.hint{position:fixed;left:20px;bottom:12px;font-size:11.5px;color:#6b6152;letter-spacing:.1em}
.notes{display:none;border-top:1px dashed #3a3020;margin-top:auto;padding-top:8px;font-size:12.5px;color:var(--dim)}
body.notes-on .notes{display:block}
@media (max-height:760px){h1{font-size:33px}.shot img{max-height:180px}p{font-size:14.6px}}
"""

JS = """
const slides=[...document.querySelectorAll('.slide')];let i=0;
const pager=document.getElementById('pager'),bar=document.getElementById('bar');
function show(n){i=Math.max(0,Math.min(slides.length-1,n));
 slides.forEach((s,k)=>s.classList.toggle('on',k===i));
 pager.textContent=(i+1)+' / '+slides.length;bar.style.width=((i+1)/slides.length*100)+'%';
 location.hash='s'+(i+1);}
addEventListener('keydown',e=>{const k=e.key;
 if(k==='ArrowRight'||k==='PageDown'||k===' '){e.preventDefault();show(i+1);}
 else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();show(i-1);}
 else if(k.toLowerCase()==='n'){document.body.classList.toggle('notes-on');}
 else if(k.toLowerCase()==='f'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}
 else if(k==='Home')show(0);else if(k==='End')show(slides.length-1);});
addEventListener('click',e=>{if(!e.target.closest('a'))show(i+1);});
show(parseInt((location.hash.match(/^#s(\\d+)$/)||[])[1]||'1',10)-1);
"""


def build_html(data: dict) -> str:
    slides = []
    for s in data["slides"]:
        blocks = "".join(render_block(b) for b in s.get("blocks", []))
        notes = f'<div class="notes">{md(s.get("notes", ""))}</div>' if s.get("notes") else ""
        sub = f'<p class="sub">{md(s["sub"])}</p>' if s.get("sub") else ""
        slides.append(
            f'<section class="slide">'
            f'<div class="kicker">{md(s["kicker"])}</div>'
            f'<h1>{md(s["title"])}</h1>{sub}'
            f'<div class="body">{blocks}</div>{notes}</section>'
        )
    return f"""<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>{html.escape(data['meta']['title'])} — 十分钟展示</title>
<style>{CSS}</style></head>
<body><div id="deck">{''.join(slides)}</div>
<div class="bar" id="bar"></div><div class="pager" id="pager">1 / {len(slides)}</div>
<div class="hint">← → 翻页 · N 备注 · F 全屏</div>
<script>{JS}</script></body></html>"""


def main() -> int:
    data = json.loads(SRC.read_text(encoding="utf-8"))
    OUT_HTML.write_text(build_html(data), encoding="utf-8", newline="")
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8", newline="")
    print(f"deck.html: {OUT_HTML.stat().st_size / 1024:.0f} KB, {len(data['slides'])} slides")
    print(f"react json: {OUT_JSON.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
