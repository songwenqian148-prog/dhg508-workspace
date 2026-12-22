# Week 6 — Individual task (agreed with Bo)

*Recorded from the one-to-one conversation. Before class 14 October 2026.*

## What I agreed to do

1. **Further expand the subjectivity of the rat in 陋巷纪年** — read the literature on animal
   perspective / animal agency in history and turn it into game design.
2. **Add NPCs that the rat can interact with.**

**Why it matters.** The game is seen from a rat's point of view, so the rat's subjectivity is what
the whole design rests on. And the interaction between the rat and the NPCs is the core place
where the rat's perspective connects to history.

**What I will bring back to show progress.** A demo of the next build: the rat's own senses
(vision cone, hearing, hiding), its body and lifespan, people who react to it as *this* rat,
and special NPCs with whom something can happen.

**Question / obstacle that remains.** How to make the human–rat relation run smoothly — while
observing as a rat, the player should still be able to learn history.

## Project plan (for next class)

| Question | Answer |
| --- | --- |
| Who is this for, and what does it help them do? | People who want to feel how history is lived from below. It lets them be a non-human witness: survive one historical moment and assemble what a rat could carry out of it. |
| Which materials and expertise does it depend on? | Primary sources for 1640 Beijing (Ming shi, Wuxing zhi, juan 28; Luo Yangxing's memorial; Wu Youxing, Wenyi lun); the animal-agency literature (de Bondt & Jaffe 2022; Rees 2017); three.js / JavaScript; DeepSeek via a Cloudflare Worker. |
| Which decision is yours, and why does it matter to the result? | The rat is not moralised and does not understand history. It only perceives (smells, sounds, hunger, fear). That decision decides what the player can know: the game never adjudicates between the four explanations — it only shows what the rat carried. |
| What currently works, and what is the real difficulty? | Working: 1640 single chapter; 4 events; 12 fragments → 4 hypotheses → 3 endings; survival, nest, pups, lineage; lifespan (12 days ≈ 2 years, three stages); vision cone + hearing + hiding; per-person reaction profiles; 4 special NPCs; AI (`/api/npc`, `/api/judge`, `/api/reconstruct`, `/api/speculate`); live at https://louxiang.louxiang.workers.dev; 83 Vitest + 4 Playwright tests. **The real difficulty: joining the two scales smoothly — a rat's unauthorised, unintelligible view on one side, the historical meaning on the other.** |
| What did your individual task change, and what will you test next? | It turned the rat from a pointer on a map into a body with a perspective: perception (108° cone, hearing, night, hide), personal reactions from each human, body/lifespan effects, and NPCs whose historical line only unlocks after the rat has witnessed the event. Next to test: whether players notice the historical line in the NPC bubble; whether the join feels smooth or forced; whether hiding still lets them learn. |

**Working features / saved examples / planned features (kept separate).**

- Working: the list above; verified with headless boot probes (0 console errors).
- Saved examples: the six-era build (archived), the design notes.
- Planned only: drag-and-drop evidence board; more chapters; relationship network view.

## Two methods I most want to learn next

1. **Role play** — to build NPCs whose reactions are not a fixed script: an agent with its own
   position and limited perception can answer the rat in the moment. It directly addresses the
   human–rat interaction problem.
2. **Relationship networks** — to make the ties between the rat and particular people visible
   over time (who recognises it, who has been helped, who is afraid). It would give the "smooth
   join" a structure instead of a single sentence.

## What I read for the task

- de Bondt, Herre, and Rivke Jaffe, "Rats and Sewers: Urban Modernity beyond the Human," *Roadsides*
  8 (2022): 65–71 — the rat as the creature moved out of sight by infrastructure; the game puts the
  player on that side.
- Rees, Amanda, "Wildlife Agencies: Practice, Intentionality and History in Twentieth-Century
  Animal Field Studies," *BJHS Themes* 2 (2017): 127–149 — the "collective intractability of
  vermin species": the rat is useful to the historian precisely because it cannot testify.
- Vandewalle et al., "Enjoying My Time in the Animus," *Games and Culture* 18, no. 5 (2023):
  643–663 — perceived realism in historical games; the design bets on simulation realism and
  character involvement rather than on spatial realism.

## Bring to class

- The next demo build (live URL and local single file).
- This record and the project plan above.
- Reading notes on the animal-agency literature.
- README, commit history, questions.md.
