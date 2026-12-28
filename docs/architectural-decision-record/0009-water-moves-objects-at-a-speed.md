# Water moves objects at a speed, and never out of reach

The Garden's sprinklers push objects, and the Harbour's tide will too. The obvious way is to give physics a force and let it work out the rest. But with a force, how far an object goes depends on friction, on its shape and on what it touches, so tall objects fall over, flat ones hardly move, and something can end up against a wall where the hole can't get beneath it.

So water moves an object along the ground at a speed that depends only on its mass: the lighter it is, the faster, down to nothing at a mass that the Level chooses. The speed changes gently, so that nothing trips when it leaves the water. Near a wall, water only pushes along it, and what another object has pushed too near is brought back. All of this is in one module, `water.ts`, and a Mechanic only says which objects are in its water and which way that runs.

We rejected:

- **A real force.** It needed different numbers for every kind of object, and designers could not tell how far something would go.
- **Physics' own walls around everything that must not be reached.** They would also stop objects that the player pushes, or that roll.
- **A separate version for the Harbour.** Water that behaves differently in each World would have to be learnt twice.

## Consequences

- A lighter object always goes further than a heavier one, whatever their shapes.
- No Target can be lost to the water, so it needs no check in each Level.
- Water can't knock anything over. A Mechanic that should do that, such as a wave, needs something else as well.
