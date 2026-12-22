# Scope — frozen for final submission (2026-12-22)

**/goal statement.** One chapter, 1640 京师大疫: a rat that does not understand history survives in a Beijing alley, ages
through two years in twelve days, witnesses four events through its senses only, collects twelve fragments, and
assembles them into four competing explanations. The game never decides which explanation is true; an AI layer
writes lines, a reconstruction, a verdict and a speculation, and everything it writes is labelled and falls back locally.

## What is in scope

- One era (`ming1640`), four events (`shanxi`, `beijingPlague`, `nineGates`, `jiashen`).
- Survival: hunger, thirst, stamina, health, disease, nest, pups, lineage.
- Lifespan: six game-days per year, twelve days for about two years; young / adult / old; speed and hunger effects;
  old-age death, lineage continues. HUD shows winter count and a fur-and-steps bar, never a year.
- Evidence: twelve fragments, four hypotheses (miasma / rats / water / divine punishment), three endings; board is a list.
- Humans: personal reaction profiles, vision cone and hearing, alert search, cat shooing, small talk; four special NPCs
  tied to events.
- AI layer via Cloudflare Worker: `/api/npc`, `/api/judge`, `/api/reconstruct`, `/api/speculate`; every request has a local fallback.
- Deployment: https://louxiang.louxiang.workers.dev (single-file HTML, about 1.8 MB).

## Non-goals (explicitly out)

- No other eras or migration; no second chapter.
- No Zhao orphan story, no Unity/Tuanjie/Unreal port.
- No drag-and-drop evidence board; no multiplayer.

## Key decisions (plan-mode Q&A, condensed)

| # | Question | Decision | Why |
| --- | --- | --- | --- |
| 1 | Core | survival + observation | a rat's day is forage, hide, breed; history is the weather |
| 2 | History | rat senses only; explanation outside the game | the rat cannot understand history |
| 3 | Verdict | no canonical truth; three endings | four accounts, not one |
| 4 | AI | text only; never rules | labels and fallbacks make it safe |
| 5 | Lifespan | two years, compressed to 12 days | visible inside one session |
| 6 | Humans | perception cone + per-person reaction profile | realism of the alley |

## Boundaries

- Every claim tagged 据 / 推断 / 设 in `week-10/data/claims.json`.
- No modern vocabulary in generated dialogue; only collected fragments may be cited in a reconstruction.
- One chapter only: 1640.
