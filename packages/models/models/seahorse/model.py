"""An orange seahorse that holds on to a stalk of sea grass with its tail."""

import math

from garden import stones
from kit import plain
from reef import ORANGE, SUN, big_eyes, coral, fin
from shop import HERE, put, spot
from snow import nub


def build(kit):
    stones(kit, [((0.02, 0.1, 0.08), (0.52, 0.44, 0.22), 10)], 5)
    for i, (x, y, high) in enumerate(((0.0, 0.0, 0.62), (0.12, 0.16, 0.5), (-0.12, 0.17, 0.56), (0.0, 0.26, 0.42))):
        put(kit, HERE, kit.tube([(x, y, 0.1), (x * 1.2 + 0.02, y, high * 0.6), (x * 1.5, y + 0.05, high)], [0.03, 0.026, 0.006], 7, 6), plain("#4f9a5c", 0.7), tint=0.5)
    look = coral(ORANGE, "#ffd9a8", 0.02, 9.0)
    line = [(0.06, -0.02, 0.24), (0.07, 0.03, 0.18), (0, 0.07, 0.2), (-0.075, 0.0, 0.27), (0.0, -0.09, 0.34), (0.0, -0.02, 0.5), (0, -0.1, 0.74), (0, -0.02, 0.96), (0, -0.06, 1.1)]
    sizes = [0.03, 0.036, 0.044, 0.055, 0.072, 0.115, 0.15, 0.1, 0.11]
    put(kit, HERE, kit.tube(line, sizes, kit.pick(18, 12, 7), kit.pick(48, 28, 13)), look, tint=0.5)
    # Rings along the body.
    for i in range(kit.pick(6, 6, 0)):
        t = i / 5
        put(kit, spot((0, -0.055 - 0.05 * math.sin(math.pi * t), 0.54 + 0.32 * t), (6 - 14 * t, 0, 0)), kit.ring(0.11 + 0.035 * math.sin(math.pi * t), 0.03, 24, 6), plain("#ffd9a8", 0.6), tint=0.6)
    put(kit, HERE, kit.ball((0.24, 0.28, 0.24), 22), look, (0, -0.1, 1.12), tint=0.55)
    put(kit, HERE, kit.tube([(0, -0.18, 1.1), (0, -0.4, 1.03)], [0.055, 0.042], 14, 3), look, tint=0.6)
    put(kit, HERE, nub(kit, (0.11, 0.06, 0.11), 14), plain("#ffd9a8", 0.5), (0, -0.41, 1.025), tint=0.6)
    for i, y in enumerate((-0.12, -0.03, 0.05)):
        put(kit, spot((0, y, 1.22 - 0.03 * i), (-26 * i + 12, 0, 0)), kit.tube([(0, 0, 0), (0, 0, 0.09)], [0.03, 0.008], 8, 1), plain(SUN, 0.5), tint=0.6)
    fin(kit, spot((0, 0.04, 0.72), (0, 0, 90)), [(0.0, 0.13), (0.14, 0.15), (0.2, 0.0), (0.12, -0.13), (0.0, -0.1)], plain(SUN, 0.5))
    big_eyes(kit, 0.105, -0.17, 1.15, 0.1, 20)
