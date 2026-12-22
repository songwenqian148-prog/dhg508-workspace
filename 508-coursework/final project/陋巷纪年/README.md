# 陋巷纪年 · Louxiang Chronicles

**A rat's chapter: 1640 京师大疫.** A short, first-person historical survival game played as a rat in Beijing during the great plague of 1640. The rat cannot read, does not understand politics, and never knows it is living through a historical event. It survives, witnesses, and carries fragments of evidence back to its nest; the player assembles those fragments into incompatible explanations, and the game never says which one is true.

- **Live:** https://louxiang.louxiang.workers.dev
- **GitHub Pages mirror:** https://songwenqian148-prog.github.io/dhg508-workspace/
- **Course:** DHG508 Critical Digital History · final project · Wenqian Song

## About — historical note

The chapter turns on the Ming History's plague entry (《明史·五行志》「京师大疫，自二月至九月」) and Luo Yangxing's memorial. Every claim in the project is tagged 据 (documented), 推断 (inferred) or 设 (invented) in `week-10/data/claims.json`; the popular 「二十余万」 figure is deliberately not used. AI tools used: DeepSeek Chat through a Cloudflare Worker (`/api/npc`, `/api/judge`, `/api/reconstruct`, `/api/speculate`), plus an AI coding assistant for code and tests. All AI text is labelled as speculation or fabrication and every request has a local fallback.

## Play

Open the live URL. Controls: **WASD** move · **E** forage / pick up a fragment · **G** evidence board · **Q** observe an event · **B** nest · **H** hide · **M** end the chapter · **Tab** archive · **Esc** pause.

## Run locally

The playable build is a single self-contained file:

```
week-09/deploy/louxiang/index.html
```

Open it in a desktop browser. It calls the same-origin Worker APIs when served over https; from `file://` it falls back to local templates.

Source modules live in `final project/陋巷纪年/` (`index.html`, `js/`, `assets/`). The single-file build is produced by:

```
python week-09/code/build_game_single.py
```

## Tests

```
cd week-10/tests
npx vitest run            # 17 files, 83 tests
npx playwright test       # 4 end-to-end checks
```

A headless boot probe (`week-09/code/probe_error.mjs`) opens the game and fails on any console error.

## What is where

| Path | Content |
|---|---|
| `final project/陋巷纪年/` | game source, `docs/`, `paper/` |
| `final project/陋巷纪年/paper/` | main.tex, references.bib, evidence.csv, evidence-table.tex, schematic.png, design-paper.pdf |
| `week-09/` | week 9 deck, research, deployment |
| `week-10/` | week 10 plan, schematic, tests, feedback, slides |
| `week-11/` | final paper mirror |
| `week-03/extinction-db/` | week 3–5 database, skill and app |
| `week-07/`, `week-08/` | week 7 AK-47 object, week 8 《图穷》 simulation |
| `week-01`, `week-02`, `week-06` | instructions (assignments to be completed) |

## Design boundary

One chapter (1640), four events, twelve fragments, four hypotheses, three endings. The evidence board is a list, not a drag-and-drop board. The game never adjudicates between explanations; the verdict and the reconstruction are generated text and labelled as such.


## Week 6 individual task

Agreed with Bo: expand the rat's subjectivity (reading on animal-perspective history) and add NPCs the rat can interact with. Full record and project plan: [week-06/individual-task.md](../../week-06/individual-task.md).
