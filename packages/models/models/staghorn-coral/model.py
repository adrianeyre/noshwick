"""A tall thicket of blue staghorn coral, with round orange corals and a small fish at its foot."""

from reef import ORANGE, PINK, branches, coral
from shop import HERE, put, spot
from snow import chunk, nub
from stoneage import rock


def build(kit):
    put(kit, HERE, chunk(kit, (2.6, 2.4, 0.6), 12, 20, 0.35, 0.07), rock("#a99aa0", "#81747f", "#b98a9c", 0.4), tint=0.4)
    blue, tips = coral("#5f8fd0", "#cfe4f6", 0.02, 9.0), coral("#dcecf8", "#ffffff", 0.006, 12.0)
    branches(kit, spot((0, 0.1, 0.4)), blue, 3.0, 0.62, 5, 0.19, 5, 2, tips)
    branches(kit, spot((0.2, -0.2, 0.4)), blue, 2.0, 1.0, 9, 0.14, 4, 1, tips)
    for x, y, s, colour in ((0.95, -0.72, 0.62, ORANGE), (-0.95, -0.7, 0.5, PINK), (0.55, -0.98, 0.36, "#f4c23f"), (-1.1, 0.4, 0.5, ORANGE), (-0.55, -1.0, 0.3, "#f4c23f")):
        put(kit, HERE, nub(kit, (s, s, s * 0.95), 22), coral(colour, bump=0.02), (x, y, 0.2 + s * 0.24), tint=0.6)
