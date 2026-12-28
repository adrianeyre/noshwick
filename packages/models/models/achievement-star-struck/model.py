"""An award: three golden stars that shoot up on bright trails."""

import math

from awards import TOP, everything, gold, place, plinth, star
from kit import paint


def build(kit):
    plinth(kit, "sky")
    group, shine = everything(kit), gold(0.17)
    trails = [
        ([(-0.05, 0.02, TOP - 0.02), (-0.09, 0.03, TOP + 0.2), (-0.21, 0.0, TOP + 0.36), (-0.33, -0.04, TOP + 0.46)], "barn red"),
        ([(0.05, 0.02, TOP - 0.02), (0.09, 0.03, TOP + 0.2), (0.21, 0.0, TOP + 0.36), (0.33, -0.04, TOP + 0.46)], "leaf"),
        ([(0.0, 0.05, TOP - 0.02), (0.012, 0.07, TOP + 0.25), (-0.012, 0.06, TOP + 0.5), (0.0, 0.03, TOP + 0.75)], "sky"),
    ]
    for points, colour in trails:
        # Three ribbons side by side: gold, the colour, and gold.
        for shift, size, look in ((-0.034, 0.013, shine), (0.0, 0.036, paint(colour, 0.2, edges=0.0)), (0.034, 0.013, shine)):
            path = [(x + shift * (1 + 0.5 * i / 3), y - 0.012 * (size < 0.02), z) for i, (x, y, z) in enumerate(points)]
            group.add(kit.tube(path, [size * 0.8, size, size * 1.1], segments=18, along=30), look, tint=0.6)
    group.add(kit.lathe([(0.0, 0.07), (0.05, 0.068), (0.1, 0.05), (0.15, 0.018), (0.165, 0.0), (0.0, 0.0)], 56, sharp=60), shine, at=(0, 0.02, TOP - 0.004), tint=0.6)
    for x, y, z, radius, lean in ((-0.335, -0.05, TOP + 0.5, 0.225, -14), (0.335, -0.05, TOP + 0.5, 0.225, 14), (0.0, 0.0, TOP + 0.86, 0.335, 0)):
        # A raised star on a flat one, which gives it an edge that catches the light.
        spot = place((x, y, z), y=lean)
        group.add(kit.plate([(a * 1.0, b * 1.0) for a, b in _line(radius)], radius * 0.16, radius * 0.045, 3), shine, matrix=spot, tint=0.5)
        group.add(star(kit, radius * 0.86, radius * 0.3, 0.5, soft=radius * 0.02), shine, matrix=spot, tint=0.75)
    # Sparks.
    for x, z, size in ((-0.33, 1.2, 0.055), (0.36, 1.24, 0.065), (-0.17, 0.68, 0.035), (0.17, 0.66, 0.035)):
        if z < 1:
            group.add(star(kit, size, size * 0.4, 0.4, 4, 0.004), paint("cream", 0.2, edges=0.0), at=(x, -0.06, z), tint=0.7)


def _line(radius):
    return [(r * math.sin(math.pi / 5 * i), r * math.cos(math.pi / 5 * i)) for i in range(10) for r in [radius if i % 2 == 0 else radius * 0.54]]
