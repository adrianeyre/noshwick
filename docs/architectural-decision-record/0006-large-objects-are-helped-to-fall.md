# Large objects are helped to fall

Left to physics alone, the Barn wedged at a slant in the opening in 87 of 147 simulated approaches, and the rim of a fast hole could throw it across the Level and leave it on its side. A Finale can't depend on luck.

So physics still decides whether an object fits ([ADR-0002](0002-physics-decides-fit.md)), but we change four things about how it gets in:

- An object more than 2.5 m wide and 2.5 m from its middle to its furthest corner is turned upright while the hole is near it, and is not pulled towards the middle of the hole.
- Once such an object fits and its middle is well inside the opening, it slides upright to the middle of the hole, instead of being pushed along by the rim.
- Gravity is weaker for larger objects, so that they fall as slowly as something heavy should look.
- The rim can't lift anything faster than 1 m/s.

These rules read only an object's size, so every Landmark gets them without its own code. The cost is that large objects never topple realistically: a World whose Mechanic is toppling something large will have to make an exception.
