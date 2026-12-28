"""A row of classrooms: red brick with wide windows, a blue band, a flat roof with skylights, and drainpipes."""

import math

from mathutils import Matrix

from city import brick, glass, spread, stone, window
from city_buildings import cooler, door, facing, flat_roof, vent
from kit import metal, paint, plain
from school import bar

WIDE, DEEP, TALL = 6.9, 3.4, 3.6


def build(kit):
    red, cream, blue = brick("#c25a42"), stone("#eadfc8"), paint("#4f86c6", 0.35, edges=0.5)
    kit.add(kit.box((WIDE + 0.24, DEEP + 0.24, 0.1), 0.03, 2), stone("#cfc3ae"), at=(0, 0, 0.05), tint=0.5)
    kit.add(kit.box((WIDE, DEEP, TALL), 0.02, 1), red, at=(0, 0, TALL / 2 + 0.05), tint=0.5)
    for z, high, look in ((0.3, 0.42, cream), (TALL - 0.36, 0.34, blue)):
        kit.add(kit.box((WIDE + 0.08, DEEP + 0.08, high), 0.025, 2), look, at=(0, 0, z), tint=0.55)
    flat_roof(kit, WIDE + 0.02, DEEP + 0.02, TALL + 0.05, red, high=0.3)
    # Wide classroom windows with coloured panels below them.
    wide = window(kit, 1.62, 1.36, bars=(3, 2), lintel="#eadfc8")
    fronts = [facing(turn, x, 1.98, DEEP / 2) for turn in (0, 180) for x in (-2.15, 0.0, 2.15)]
    spread(kit, wide, fronts + [facing(turn, 0, 1.98, WIDE / 2) for turn in (90, 270)])
    for turn in (0, 180):
        for x, colour in zip((-2.15, 0.0, 2.15), ("sunshine", "leaf", "pumpkin")):
            kit.add(kit.box((1.74, 0.05, 0.5), 0.02, 2), paint(colour, 0.4), matrix=facing(turn, x, 0.82, DEEP / 2 + 0.02), tint=0.55)
    # Paper chains, stars and a sun in the windows.
    if kit.detail != "low":
        for x, colours in ((-2.15, ("sunshine", "barn red", "sky")), (0.0, ("leaf", "blossom", "sunshine")), (2.15, ("sky", "sunshine", "barn red"))):
            for i in range(3):
                star = []
                for k in range(10):
                    r, a = (0.14 if k % 2 == 0 else 0.062), math.pi / 2 + math.pi * k / 5
                    star.append((r * math.cos(a), r * math.sin(a)))
                kit.add(kit.plate(star, 0.018, 0.004, 1), plain(colours[i], 0.7), at=(x - 0.54 + i * 0.54, -DEEP / 2 - 0.045, 2.36 - 0.05 * (i % 2)), turn=(0, 9 * (i - 1), 0), tint=0.6)
    # Drainpipes between the windows.
    for x in (-1.08, 1.08):
        bar(kit, [(x, -DEEP / 2 - 0.08, 0.1), (x, -DEEP / 2 - 0.08, TALL + 0.02)], 0.055, paint("#4f86c6", 0.4), segments=14)
        for z in (0.9, 2.0, 3.0):
            kit.add(kit.box((0.18, 0.1, 0.06), 0.015, 2), metal("steel", 0.35), at=(x, -DEEP / 2 - 0.05, z), tint=0.5)
    # Skylights and machinery on the roof.
    for x in (-1.9, 0.0):
        kit.add(kit.box((1.3, 1.5, 0.2), 0.03, 2), paint("cream", 0.4), at=(x, 0, TALL + 0.16), tint=0.6)
        kit.add(kit.box((1.1, 1.3, 0.12), 0.05, 3), glass(), at=(x, 0, TALL + 0.27), tint=0.6)
        kit.add(kit.box((0.05, 1.32, 0.14), 0.014, 1), paint("cream", 0.4), at=(x, 0, TALL + 0.28), density=0.6)
    cooler(kit, (2.1, 0.35, TALL + 0.06), 0.9, 8)
    vent(kit, (2.7, -0.85, TALL + 0.05), 0.45)
    # A football that nobody could get back.
    kit.add(kit.ball((0.3, 0.3, 0.3), 24), plain("cream", 0.5), at=(1.2, -1.0, TALL + 0.22), tint=0.7)
