"""A cream and blue police car with a light bar."""

import math

from city import car, drape
from kit import metal, paint, plain


def build(kit):
    skin = car(kit, "cream", trim="sky", door="sky")
    # A star on each door, and a blue panel on the bonnet.
    star = []
    for i in range(10):
        r = 0.125 if i % 2 == 0 else 0.058
        star.append((r * math.sin(math.pi * i / 5), r * math.cos(math.pi * i / 5)))
    for side in (-1, 1):
        kit.add(kit.plate(star, 0.016, 0.005, 1), paint("sunshine", 0.3), at=(side * 0.875, -0.15, 0.66), turn=(0, 0, 90), tint=0.6)
    drape(kit, skin, (-0.33, 0.33), (-1.28, -0.78), paint("sky", 0.3))
    # The lights.
    kit.add(kit.box((0.96, 0.2, 0.05), 0.018, 2), plain("charcoal", 0.5), at=(0, 0.12, 1.565), tint=0.5)
    for x, colour in ((-0.31, "sky"), (0.31, "barn red")):
        kit.add(kit.box((0.32, 0.17, 0.15), 0.055, 4), paint(colour, 0.12, edges=0), at=(x, 0.12, 1.655), tint=0.75)
        kit.add(kit.box((0.2, 0.18, 0.04), 0.014, 2), paint("cream", 0.12, edges=0), at=(x, 0.12, 1.65), tint=0.9)
    kit.add(kit.box((0.24, 0.16, 0.11), 0.03, 3), metal("steel", 0.3), at=(0, 0.12, 1.635), tint=0.6)
    kit.add(kit.tube([(-0.4, 0.62, 1.48), (-0.42, 0.72, 1.82)], [0.012, 0.007], segments=8, along=2), metal())
