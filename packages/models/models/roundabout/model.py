"""A children's roundabout: a painted wooden deck with hoops to hold and a wheel in the middle."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, wood
from school import bar, bolt


def build(kit):
    colours = ("barn red", "sunshine", "sky", "leaf", "pumpkin", "cream")
    steel, dark = metal("steel", 0.25), plain("charcoal", 0.7)
    kit.add(kit.lathe([(0.0, 0.02), (0.7, 0.02), (0.72, 0.1), (0.6, 0.2), (0.0, 0.2)], 40, sharp=50), dark, tint=0.4, density=0.4)
    # The deck: six wedges, each of a different colour, in a steel rim.
    steps = kit.pick(10, 5, 3)
    for i, colour in enumerate(colours):
        half = math.pi / 6 - 0.006
        arc = lambda r: [(r * math.cos(-half + 2 * half * k / steps), r * math.sin(-half + 2 * half * k / steps)) for k in range(steps + 1)]
        outline = [*arc(1.8), *reversed(arc(0.3))]
        data = kit.plate(outline, 0.075, 0.014, 2)
        kit.add(data, wood(colour, painted=True, roughness=0.55), matrix=Matrix.Rotation(math.pi / 3 * i, 4, "Z") @ Matrix.Translation((0, 0, 0.27)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.5 + 0.03 * i, grain=0)
    kit.add(kit.lathe([(1.76, 0.18), (1.87, 0.18), (1.9, 0.2), (1.9, 0.31), (1.87, 0.33), (1.78, 0.33), (1.78, 0.3), (1.76, 0.3)], 84, sharp=50), steel, tint=0.55)
    kit.add(kit.lathe([(0.0, 0.225), (1.78, 0.225)], 40), dark, density=0.2, tint=0.3)
    # Six hoops.
    for i in range(6):
        turn = Matrix.Rotation(math.pi / 3 * (i + 0.5), 4, "Z")
        look = paint(colours[(i + 2) % 5], 0.3)
        bar(kit, [(0.62, 0, 0.3), (0.62, 0, 0.98), (0.74, 0, 1.1), (1.5, 0, 1.1), (1.66, 0, 0.98), (1.68, 0, 0.3)], 0.038, look, along=36, segments=16, matrix=turn, tint=0.5)
        bar(kit, [(0.62, 0, 0.68), (1.67, 0, 0.68)], 0.026, steel, matrix=turn)
        bolt(kit, [turn @ Matrix.Translation((x, y, 0.31)) for x in (0.62, 1.68) for y in (-0.09, 0.09)], 0.026)
        for x in (0.62, 1.68):
            kit.add(kit.rod(0.075, 0.03, 18, 0.01), steel, matrix=turn @ Matrix.Translation((x, 0, 0.318)), tint=0.6, density=0.6)
    # The wheel in the middle turns it.
    kit.add(kit.lathe([(0.0, 1.0), (0.09, 1.0), (0.09, 0.42), (0.2, 0.34), (0.32, 0.31), (0.32, 0.27), (0.0, 0.27)], 32, sharp=50), paint("charcoal", 0.4, edges=0.5), tint=0.5)
    kit.add(kit.ring(0.36, 0.036, 56, 14), paint("sunshine", 0.28), at=(0, 0, 1.12), tint=0.6)
    for i in range(3):
        a = 2 * math.pi * i / 3 + 0.5
        bar(kit, [(0, 0, 1.02), (0.36 * math.cos(a), 0.36 * math.sin(a), 1.12)], 0.026, steel)
    kit.add(kit.ball((0.21, 0.21, 0.15), 28), paint("barn red", 0.28), at=(0, 0, 1.05), tint=0.6)
