"""A cut block on a wooden sledge, roped down, with a jar that wets the sand so that it slides."""

import math

from egypt import RED, sandstone, sand
from garden import terracotta
from harbour import rope
from kit import paint, wood
from shop import HERE, put, spot


def build(kit):
    oak, dark = wood("oak"), wood("dark oak")
    for x in (-0.58, 0.58):
        kit.add(kit.tube([(x, -2.02, 0.48), (x, -1.9, 0.22), (x, -1.6, 0.13), (x, 1.9, 0.13)], [0.13, 0.13], 14, 24), dark, tint=0.5)
        for y in (-1.3, 1.6):
            put(kit, HERE, kit.box((0.1, 0.1, 0.36), 0.02, 2), oak, (x, y, 0.36), tint=0.5)
    for y in (-1.72, -1.1, -0.3, 0.5, 1.3, 1.8):
        put(kit, HERE, kit.box((1.62, 0.2, 0.14), 0.03, 2), oak, (0, y, 0.3), tint=0.35 + 0.1 * (y > 0))
    put(kit, HERE, kit.box((1.36, 2.6, 1.24), 0.06, 4), sandstone("#ead4a6", "#d2b27a"), (0, 0.32, 0.99), tint=0.5)
    # Red guide lines round the block.
    red = paint(RED, 0.8, edges=0)
    if kit.detail != "low":
        for z in (0.62, 1.36):
            for x in (-1, 1):
                put(kit, HERE, kit.box((0.012, 2.4, 0.03), 0.004, 1), red, (x * 0.683, 0.32, z), density=0.6)
            put(kit, HERE, kit.box((1.2, 0.012, 0.03), 0.004, 1), red, (0, -0.983, z), density=0.6)
    for y in (-0.5, 1.12):
        rope(kit, [(-0.72, y, 0.3), (-0.725, y, 1.0), (-0.68, y, 1.63), (0, y, 1.665), (0.68, y, 1.63), (0.725, y, 1.0), (0.72, y, 0.3)], 0.045, along=46)
    for i, side in enumerate((-1, 1)):
        rope(kit, [(side * 0.58, -1.9, 0.42), (side * 0.5, -2.05, 0.2), (side * 0.2, -1.78, 0.46), (side * -0.1, -1.4, 0.44)], 0.04, along=18)
    # A mallet lies on top, and a water jar stands at the front.
    put(kit, spot((0.25, 0.5, 1.72), (0, 90, 30)), kit.lathe([(0.0, -0.17), (0.1, -0.16), (0.11, 0.0), (0.09, 0.15), (0.0, 0.16)], 22, sharp=60), dark, tint=0.6)
    put(kit, HERE, kit.tube([(0.25, 0.5, 1.72), (0.0, 0.92, 1.65)], [0.032, 0.028], 10, 1), oak, tint=0.6)
    put(kit, spot((0.02, -1.42, 0.36)), kit.lathe([(0.0, 0.0), (0.14, 0.0), (0.25, 0.24), (0.24, 0.42), (0.13, 0.56), (0.16, 0.64), (0.12, 0.64), (0.08, 0.54), (0.0, 0.5)], 32, sharp=60), terracotta("#c97a4c", "#e0a67c"), tint=0.5)
