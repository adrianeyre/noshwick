# Nosh

Nosh is a hungry hole with the crimped lip of a pie and a tongue. There are no eyes, teeth or arms: everything Nosh feels is shown by the crust, which swells, rises, ripples, leans and pales, and by the tongue. The reasons are in [the visual identity](../identity/README.md#compared-with-other-hole-games).

| Moment | What Nosh does |
|---|---|
| Swallow | Gulps: the crust draws together and stands up. Then, now and then, licks its lips |
| Combo | Waves run round the crust, higher the longer the Combo is |
| New Tier | Rises and glows like a loaf in the oven, then licks its lips |
| Shrink | Shrivels, pales and shivers until it is over |
| Near miss | Reaches for what stayed out, then sinks. A near miss is something that was well over the hole and got away, or a bomb that passed close by |
| Clear | Ripples with the tongue out |
| Failure | Sags and pales, tongue hanging |
| Standing still for 2.5 seconds | Breathes, licks its lips and yawns |

![Every reaction from start to end, and with reduced motion](moods.jpg)

With reduced motion Nosh takes a pose for each moment instead of moving, and doesn't idle.

## Size and Cosmetics

![Nosh at the size of the first and last Tiers, on every ground, and with every Cosmetic](wear.jpg)

A dark line keeps the crust clear on ground of any colour.

## The last Target

When the last Target starts to fall, play slows to a third of its speed for 1.4 seconds and the camera moves in. The simulation takes exactly the same steps, so the time left, the Stars and the Score are the same as without it. With reduced motion there is no slow motion and no close-up, only the words "The last one!". Endless has none, because another Wave follows.

![The last Target falling, the clear and the results on a desktop, and the first two on a phone](last-target.jpg)

## How it works

[`mood.ts`](../../apps/web/src/play/mood.ts) reads the state of play and chooses a face, and [`nosh.ts`](../../apps/web/src/play/nosh.ts) draws it. Neither can change the simulation ([ADR-0001](../architectural-decision-record/0001-simulation-independent-of-react.md)). The inner edge of the crust never moves, so the opening always looks exactly as wide as the hole that things fall into. [`mood.test.ts`](../../apps/web/test/mood.test.ts) plays a Level with and without reactions and compares every step.

To review Nosh, run `pnpm dev` and open http://localhost:5280/?nosh, where every reaction, size, ground and Cosmetic can be chosen. `pnpm nosh:photograph docs/nosh` makes the first two pictures.
