# Each Endless Wave is a new simulation

In Endless, clearing a Wave's Targets refills the World and returns the hole to its starting size, for as long as the player lasts. The obvious way is to keep one simulation and put every swallowed object back. But each part of a Level that remembers something would then need a second way to start: animals that are tired, stacks that have fallen, a gate that is open, a crane that holds its load, a pan that is hot. Anything that was forgotten would only show after several Waves. A physics world that runs for an hour also keeps whatever it doesn't tidy up.

So every Wave is a new simulation of the same Level, and the last one is freed as soon as the new one takes over. A Wave starts exactly as its Level does, except for where the hole is. What a run needs besides, which is its clock, Score and Wave, is kept outside, in `Endless`.

The new Wave starts at the clear ground nearest to the hole. In between, the timer stops for 1.6 seconds: what is left sinks into the ground, and then everything rises out of it, starting beside the hole and spreading outwards. Nothing can therefore appear on top of the hole, or come from nowhere.

The Daily Challenge needs no such machinery. It is a Level, or one with a few settings changed, and the date picks it from a list in the game.

We rejected:

- **Putting objects back in the same simulation**, for the reasons above.
- **Adding objects while the Wave is played.** They would need somewhere to appear that the player can't see, and a Level is often smaller than the view.
- **Making Waves harder with new layouts.** Nothing would have shown that they can be cleared. Less time for each Wave is enough to end every run.

## Consequences

- A new Mechanic works in Endless without any code of its own, unless it draws or announces something that must stop while the World sinks and rises, such as the crane and the tide.
- Building the next Wave takes a moment, which is hidden while the World is out of sight.
- Memory and speed don't depend on how long a run is. A test plays 20 Waves and measures both.
- A Level played in Endless needs clear ground for the hole wherever a Wave ends, which another test checks by having the Bot play every World.
