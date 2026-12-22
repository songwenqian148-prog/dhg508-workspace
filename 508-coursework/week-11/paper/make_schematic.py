"""Generate paper/schematic.png — architecture & feedback-loop diagram."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent / "schematic.png"
W, H = 1800, 1120
BG = (250, 247, 240)
INK = (34, 28, 20)
ACCENT = (122, 75, 32)
GREY = (110, 100, 86)

img = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(img)

FONT_EN = r"C:\Windows\Fonts\arial.ttf"
FONT_EN_B = r"C:\Windows\Fonts\arialbd.ttf"
FONT_CJK = r"C:\Windows\Fonts\msyh.ttc"


def font(size, bold=False, cjk=False):
    if cjk:
        try:
            return ImageFont.truetype(FONT_CJK, size)
        except Exception:
            return ImageFont.truetype(FONT_EN, size)
    return ImageFont.truetype(FONT_EN_B if bold else FONT_EN, size)


def box(x0, y0, x1, y1, title, lines, fill=(255, 252, 244), outline=INK, title_color=ACCENT, fs=26, lfs=21):
    d.rounded_rectangle([x0, y0, x1, y1], radius=14, fill=fill, outline=outline, width=3)
    d.text((x0 + 18, y0 + 10), title, font=font(fs, bold=True), fill=title_color)
    yy = y0 + 10 + fs + 12
    for ln in lines:
        d.text((x0 + 18, yy), ln, font=font(lfs), fill=INK)
        yy += lfs + 8


def arrow(x0, y0, x1, y1, color=INK, width=4, head=16):
    d.line([x0, y0, x1, y1], fill=color, width=width)
    import math
    ang = math.atan2(y1 - y0, x1 - x0)
    for s in (0.5,):
        for da in (2.6, -2.6):
            d.line([x1, y1, x1 + head * math.cos(ang + da / 2.3), y1 + head * math.sin(ang + da / 2.3)], fill=color, width=width)


d.text((40, 26), "Louxiang Chronicles — one chapter, 1640", font=font(48, bold=True), fill=INK)
d.text((40, 88), "a rat that does not understand history carries fragments home · the player assembles the possibilities · the game never decides",
       font=font(23), fill=GREY)

# Row 1: data -> rules -> UI
box(40, 150, 480, 350, "DATA", [
    "era-3-ming.js · 4 events (1640)",
    "fragments.js · 12 fragments → 4 hypotheses",
    "claims.json · 据 / 推断 / 设",
    "rat-views.js · only the rat's senses",
], fs=28)
box(560, 150, 1180, 350, "RULES (vanilla JS)", [
    "survival · hunger / thirst / stamina / disease / nest / pups",
    "lifespan · 6 days = 1 year · 12 days = 2 years · 3 stages",
    "perception · 108° vision cone · hearing · hide (H) · night",
    "reaction profile per person · chase / freeze / call / flee",
    "4 special NPCs · coffin maker / guard / corpse collector / priest",
], fs=28, lfs=20)

box(1280, 150, 1760, 350, "INTERFACE", [
    "three.js r160 · procedural city",
    "HUD · winters, age bar (fur & steps)",
    "evidence board (G)",
    "chapter interlude · AI verdict",
], fs=28)

arrow(480, 250, 560, 250)
arrow(1180, 250, 1280, 250)

# Row 2: AI layer
box(430, 420, 1370, 560, "AI LAYER — Cloudflare Worker → DeepSeek Chat", [
    "/api/npc · contextual passer-by lines      /api/reconstruct · fictional reconstruction from collected fragments",
    "/api/judge · a verdict on the rat's life     /api/speculate · evidence, assumptions, certainty, contradiction",
    "constraints: period vocabulary · cite only collected fragments · label fabrication · local fallback for every call",
], fs=27, lfs=21, fill=(255, 247, 228))
arrow(1520, 350, 1050, 420)
d.text((1380, 368), "calls", font=font(22), fill=ACCENT)

# Row 3: deploy + boundaries
box(40, 620, 880, 790, "DEPLOYMENT", [
    "single self-contained HTML (~1.8 MB)  →  Cloudflare Pages",
    "Worker routes APIs; key stored as secret (never in the browser)",
    "boundaries: 1640 only · 4 events · no modern words · no canonical truth",
], fs=27, lfs=21)
box(940, 620, 1760, 790, "WHAT THE PLAYER DOES", [
    "WASD move · E forage / pick up · Q observe an event · G evidence board",
    "B nest · H hide · M end chapter · Tab archive",
    "four explanations: miasma / rats / water / divine punishment — two can stand at once",
], fs=27, lfs=21)

# Row 4: verification loops
box(40, 850, 1760, 1060, "VERIFICATION & FEEDBACK LOOPS", [
    "Vitest · 17 files · 83 tests — claims coverage, provenance, lifespan thresholds, blink-scale regression, vision cone, alert state, fallbacks",
    "Playwright · 4 e2e — load with 0 console errors · companion quest marker · save & continue · public URL reachable",
    "headless Chrome boot probe → 0 errors · two classmates' feedback → fixes → regression tests (shadow throttling, BFS reachability, nameplates, cat eyes)",
], fs=28, lfs=21, fill=(238, 245, 235))
arrow(900, 560, 900, 620)

d.text((40, 1082), "Sources: Ming shi (Wuxing zhi, juan 28) · Wu Youxing, Wenyi lun (1642) · Cao Shuji (1997) · de Bondt & Jaffe (2022) · Rees (2017) · Vandewalle et al. (2023)",
       font=font(19), fill=GREY)

OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print("saved", OUT, img.size)
