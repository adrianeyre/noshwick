"""Two swings on a blue frame: a rubber seat on chains and a red one beside it, both caught in mid swing."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from school import bar, base_plate


def build(kit):
    blue, yellow, steel = paint("sky", 0.3), paint("sunshine", 0.3), metal("steel", 0.3)
    top = 2.86
    for side in (-1, 1):
        for y in (-1, 1):
            bar(kit, [(side * 1.88, y * 1.0, 0.02), (side * 1.68, y * 0.06, top)], 0.068, blue, segments=24)
            base_plate(kit, side * 1.88, y * 1.0, 0.16)
        bar(kit, [(side * 1.815, -0.7, 0.94), (side * 1.815, 0.7, 0.94)], 0.046, yellow, segments=18)
        kit.add(kit.box((0.2, 0.3, 0.24), 0.06, 4), yellow, at=(side * 1.68, 0, top - 0.02), tint=0.6)
        kit.add(kit.ball((0.16,) * 3, 20), yellow, at=(side * 1.87, 0, top), tint=0.6)
    bar(kit, [(-1.86, 0, top), (1.86, 0, top)], 0.075, blue, segments=26, tint=0.6)
    for x, swing, colour in ((-0.8, 15, "barn red"), (0.8, -11, "leaf")):
        hang = Matrix.Translation((x, 0, top - 0.09)) @ Matrix.Rotation(math.radians(swing), 4, "X")
        for side in (-0.33, 0.33):
            kit.add(kit.box((0.09, 0.19, 0.1), 0.03, 3), steel, at=(x + side, 0, top - 0.07), tint=0.5)
            # A chain: links that lie along and across in turn.
            long = 1.98
            if kit.detail == "high":
                count = 22
                each = long / count
                links = []
                for turn in (0, 1):
                    ring = kit.ring(0.027, 0.0105, 12, 6)
                    base = hang @ Matrix.Translation((side, 0, -each * (0.5 + turn))) @ Matrix.Rotation(math.pi / 2 * turn, 4, "Z") @ Matrix.Diagonal((1, 1, 2.0, 1)) @ Matrix.Rotation(math.pi / 2, 4, "X")
                    links.append((kit.add(ring, steel, matrix=base, tint=0.6, density=0.8), base.inverted()))
                for i in range(2, count):
                    part, back = links[i % 2]
                    base = hang @ Matrix.Translation((side, 0, -each * (0.5 + i))) @ Matrix.Rotation(math.pi / 2 * (i % 2), 4, "Z") @ Matrix.Diagonal((1, 1, 2.0, 1)) @ Matrix.Rotation(math.pi / 2, 4, "X")
                    kit.repeat(part, [base @ back])
            else:
                bar(kit, [(side, 0, 0), (side, 0, -long)], 0.02, steel, matrix=hang, segments=10)
            # A soft sleeve to hold.
            bar(kit, [(side, 0, -1.02), (side, 0, -1.5)], 0.037, paint(colour, 0.5), matrix=hang, segments=14)
            kit.add(kit.box((0.07, 0.16, 0.13), 0.028, 3), steel, matrix=hang @ Matrix.Translation((side, 0, -long - 0.02)), tint=0.5)
        # The seat sags a little.
        steps = kit.pick(14, 7, 4)
        sag = lambda x_: -long - 0.06 - 0.045 * (1 - (x_ / 0.37) ** 2)
        spots = [-0.37 + 0.74 * i / steps for i in range(steps + 1)]
        outline = [(x_, sag(x_)) for x_ in spots] + [(x_, sag(x_) + 0.055) for x_ in reversed(spots)]
        kit.add(kit.plate(outline, 0.34, 0.022, 3), paint(colour, 0.45), matrix=hang, tint=0.55)
