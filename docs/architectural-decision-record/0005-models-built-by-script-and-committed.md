# Models are built from scripts, and the finished files are committed

Most models are Python scripts that Blender runs, and `pnpm models:build` bakes and compresses them. The finished `.glb` files are committed next to their sources, although they could be rebuilt. We rejected building them in CI, because a full set takes hours of processor time and Blender's results can change between versions, so what was reviewed would not be exactly what is deployed. We rejected Git LFS, because GitHub's free allowance is small and the £0 budget rules out paying for more.

## Consequences

- Only someone who changes a model needs Blender. CI checks the finished files but can't tell whether they match their source, so a pull request that changes a source must also rebuild it.
- Every rebuild adds to the size of the repository for good, so models are reviewed locally before they are committed.
- A model can still be made by hand, as a Blender file, and goes through the same bake, compression and checks.
