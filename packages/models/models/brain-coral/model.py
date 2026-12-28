"""A great round brain coral with winding ridges, and two small corals at its foot."""

from reef import ORANGE, PINK, coral, maze
from shop import HERE, put, spot
from snow import nub


def build(kit):
    dome = kit.ball((1.9, 1.8, 2.1), kit.pick(64, 38, 18))
    for v in dome.vertices:
        v.co.z = max(v.co.z, -0.02)
    put(kit, HERE, dome, maze("#f0a35e", "#b9604a", 3.4), (0, 0, 0.18), tint=0.55)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.8, 0.0), (0.9, 0.12), (0.93, 0.24), (0.0, 0.3)], 40, sharp=70), coral("#a8606a", "#dba59b", 0.02), tint=0.4)
    for x, y, s, colour in ((0.74, -0.6, 0.44, PINK), (-0.78, -0.5, 0.34, ORANGE), (0.5, -0.78, 0.26, "#f4c23f")):
        put(kit, HERE, nub(kit, (s, s, s * 0.95), 22), coral(colour, bump=0.015), (x, y, s * 0.4), tint=0.6)
