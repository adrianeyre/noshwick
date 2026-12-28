# The simulation runs independently of React

A plain TypeScript package owns the whole simulation: Rapier physics, the hole, Mechanics and scoring, advanced on a fixed timestep. React and react-three-fiber only draw its state. We rejected `@react-three/rapier`, the usual choice in this stack, because it ties the physics world to React components, and physics decides what is swallowed ([ADR-0002](0002-physics-decides-fit.md)). The CI bot must therefore run the same simulation without a browser, and score replay may need to later.

## Consequences

We write the synchronisation between physics bodies and rendered objects ourselves.
