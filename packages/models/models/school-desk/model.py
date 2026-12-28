"""A classroom desk with an oak top, a blue tray, an open exercise book, a pencil and a pot of ink-blue paint."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, wood
from school import bar, book, pages, rubber_foot


def build(kit):
    steel, blue = paint("charcoal", 0.4, edges=0.6), paint("sky", 0.34)
    kit.add(kit.box((1.68, 1.16, 0.065), 0.03, 4), wood("oak", roughness=0.5), at=(0, 0, 0.8), tint=0.6, grain=0)
    kit.add(kit.box((1.69, 1.17, 0.03), 0.012, 2), paint("cream", 0.4), at=(0, 0, 0.765), tint=0.5)
    # An open tray below the top.
    kit.add(kit.box((1.3, 0.86, 0.03), 0.012, 2), blue, at=(0, 0.02, 0.57), tint=0.5)
    for x in (-0.65, 0.65):
        kit.add(kit.box((0.035, 0.86, 0.19), 0.014, 2), blue, at=(x, 0.02, 0.655), tint=0.55)
    kit.add(kit.box((1.3, 0.035, 0.19), 0.014, 2), blue, at=(0, 0.44, 0.655), tint=0.55)
    book(kit, (-0.28, -0.08, 0.585), (0.5, 0.36, 0.06), "barn red", 4)
    book(kit, (-0.26, -0.07, 0.645), (0.46, 0.34, 0.05), "leaf", -5, 0.6)
    for x in (-0.74, 0.74):
        side = math.copysign(1, x)
        for y in (-0.5, 0.5):
            bar(kit, [(x, y, 0.04), (x - side * 0.03, y * 0.96, 0.76)], 0.036, steel)
            rubber_foot(kit, (x, y, 0), 0.052, 0.08)
        bar(kit, [(x, -0.49, 0.3), (x, 0.49, 0.3)], 0.026, steel)
    bar(kit, [(-0.74, 0.49, 0.32), (0.74, 0.49, 0.32)], 0.026, steel)
    # An open exercise book, a little arched on each side of its fold.
    turn = Matrix.Translation((-0.24, -0.12, 0.833)) @ Matrix.Rotation(math.radians(9), 4, "Z")
    kit.add(kit.box((0.9, 0.6, 0.018), 0.008, 2), plain("barn red", 0.6), matrix=turn @ Matrix.Translation((0, 0, 0.009)), tint=0.5)
    steps = kit.pick(10, 5, 3)
    for side in (-1, 1):
        top = [(side * 0.42 * i / steps, 0.022 + 0.05 * math.sin(math.pi * (i / steps) ** 0.6) ** 0.8 + 0.006) for i in range(steps + 1)]
        outline = [*top, (side * 0.42, 0.016), (0, 0.016)]
        kit.add(kit.plate(outline if side > 0 else outline[::-1], 0.56, 0.005, 1), pages(), matrix=turn, tint=0.7)
        if kit.detail != "low":
            for line in range(5):
                long = (0.27, 0.24, 0.28, 0.2, 0.25)[(line + (side > 0) * 2) % 5]
                kit.add(kit.box((long, 0.016, 0.004), 0.0015, 1), plain("sky", 0.8), matrix=turn @ Matrix.Translation((side * 0.24, 0.17 - line * 0.085, 0.063)) @ Matrix.Rotation(math.radians(side * 6), 4, "Y"), tint=0.5, density=0.6)
    # A pencil and a small pot.
    kit.add(kit.tube([(0.3, -0.34, 0.86), (0.62, -0.16, 0.86)], [0.026, 0.026], segments=6, along=1), paint("sunshine", 0.35), tint=0.6)
    kit.add(kit.lathe([(0.027, 0.0), (0.0, 0.08)], 12), wood("straw"), matrix=Matrix.Translation((0.3, -0.34, 0.86)) @ (Matrix.Rotation(math.atan2(-0.18, -0.32), 4, "Z") @ Matrix.Rotation(math.pi / 2, 4, "Y")), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.03), (0.075, 0.03), (0.08, 0.2), (0.105, 0.215), (0.11, 0.2), (0.1, 0.02), (0.085, 0.0), (0.0, 0.0)], 32, sharp=60), paint("pumpkin", 0.25), at=(0.55, 0.32, 0.832), tint=0.6)
    for x, y, colour, way in ((0.02, 0.02, "leaf", 0.12), (-0.03, 0.0, "barn red", -0.14), (0.0, -0.03, "sky", 0.02)):
        kit.add(kit.tube([(0.55 + x, 0.32 + y, 0.86), (0.55 + x + way * 0.3, 0.32 + y * 2, 1.12)], [0.017, 0.017], segments=6, along=1), paint(colour, 0.35), tint=0.6, density=0.8)
