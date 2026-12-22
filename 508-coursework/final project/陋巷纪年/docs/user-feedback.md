# Playtesting feedback and regression locks

Two classmates played the public build on their own machines (Chrome). Their words were relayed to me
informally, not recorded verbatim; the six entries below summarise them in the same order as
`week-10/feedback/feedback.json`.

| # | What a tester said | What changed | Regression test |
|---|---|---|---|
| 1 | Severe frame drops; "make it 120 fps" | pixel ratio cap 2→1.25; PCF shadow; adaptive resolution 0.6–1.0; shadow refresh every 3rd frame | `feedback.spec.js` › 掉帧 |
| 2 | People keep walking into walls | grid BFS navigation (`js/game/nav.js`); waypoints reachable; stuck detection clears path and retargets | `feedback.spec.js` › 撞墙 |
| 3 | The cat gets stuck in walls | cats use ground paths; auto-unstick; reachable patrol targets | `nav.spec.js` › 猫 |
| 4 | People keep walking into walls (again) | tangential wall-slide offsets; retarget every 0.45 s; unstick at 1.0 s | `nav.spec.js` › 撞墙 |
| 5 | Bad cat model | cat rebuilt; real root cause: blink animation set eye `scale.y` absolutely (eyes became blades) — now multiplied by stored base scale | `nav.spec.js` › 猫眨眼 |
| 6 | Key plot NPCs are hard to notice | nameplates anchored to the head bone; gold/green dots on the minimap | `nav.spec.js` › 剧情人物名牌 |

Later, a single-chapter rebuild removed some of that regression suite from the active test run (those
specs were archived with the six-era build). The current suite is 17 files / 83 Vitest tests plus 4
Playwright tests; the eye-scale, rendering and claim-boundary regressions remain covered.
