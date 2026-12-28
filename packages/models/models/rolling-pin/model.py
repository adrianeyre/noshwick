"""A wooden rolling pin with red handles, dusted with flour."""

import math

from kit import material, paint, wood
from kitchen import chrome


@material
def floured(n):
    """Pale wood with cloudy patches of flour."""
    at = n.attribute("local", vector=True)
    grain = n.noise(n.stretch(at, (0.6, 9.0, 9.0)), 1.8, 3.0, 0.6)
    bare = n.mix(n.smooth(grain, 0.3, 0.75, 0.0, 0.55), "#d9a566", "#a96f3c")
    dust = n.noise(n.stretch(at, (2.2, 1.6, 1.6)), 1.7, 4.0)
    return n.finish(n.mix(n.smooth(dust, 0.5, 0.68, 0.0, 0.85), bare, "#fbf1dc"), 0.75, height=grain, bump=0.002, edges=0.4)


def build(kit):
    red, lie = paint("barn red", 0.28, edges=0.5), (0, 90, 0)
    kit.add(kit.rod(0.205, 1.3, 48, 0.04), floured(), at=(0, 0, 0.21), turn=lie, tint=0.5, grain=2)
    for side in (-1, 1):
        grip = [(0.0, 0.0), (0.05, 0.0), (0.055, 0.05), (0.075, 0.09), (0.09, 0.17), (0.082, 0.26), (0.062, 0.31), (0.075, 0.345), (0.06, 0.385), (0.0, 0.395)]
        kit.add(kit.lathe(grip, 28, sharp=60), red, at=(side * 0.655, 0, 0.21), turn=(0, side * 90, 0), tint=0.55)
        kit.add(kit.lathe([(0.0, 0.02), (0.085, 0.02), (0.095, 0.01), (0.095, -0.02)], 28, sharp=50), chrome(), at=(side * 0.655, 0, 0.21), turn=(0, side * 90, 0), tint=0.6, density=0.7)
