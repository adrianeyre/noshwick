"""A cream washing machine with a big round door, full of colourful clothes and suds."""

import math

from mathutils import Matrix

from city import glass
from kit import paint, plain, wood
from kitchen import cast_iron, chrome, enamel, feet, handle, knob, upright


def build(kit):
    cream, blue, steel = enamel("cream"), enamel("sky"), chrome()
    front = -0.93
    feet(kit, 1.9, 1.7)
    kit.add(kit.box((2.12, 1.84, 2.14), 0.11, 5), cream, at=(0, 0.03, 1.19), tint=0.5)
    kit.add(kit.box((2.18, 1.96, 0.13), 0.05, 4), wood("oak", roughness=0.45), at=(0, 0.0, 2.31), tint=0.6)
    # The panel: a drawer for powder, a clock face and two dials.
    kit.add(kit.box((1.94, 0.1, 0.38), 0.045, 4), blue, at=(0, front + 0.03, 1.96), tint=0.55)
    kit.add(kit.box((0.62, 0.06, 0.24), 0.03, 3), cream, at=(-0.58, front - 0.02, 1.96), tint=0.65)
    handle(kit, Matrix.Translation((-0.58, front - 0.045, 1.93)), 0.34, steel, 0.06, 0.02)
    for x, colour in ((0.62, "barn red"), (0.26, "sunshine")):
        knob(kit, upright((x, front - 0.02, 1.96)), 0.125, enamel(colour), "cream")
    for i in range(3):
        kit.add(kit.ball((0.07, 0.05, 0.07), 14), paint(("leaf", "sunshine", "barn red")[i], 0.15, edges=0), at=(-0.1, front - 0.02, 2.05 - 0.09 * i), tint=0.7, density=0.7)
    # The round door stands out from the front.
    door = upright((0, front, 0.98))
    kit.add(kit.lathe([(0.58, -0.05), (0.7, 0.0), (0.72, 0.05), (0.69, 0.11), (0.6, 0.13), (0.55, 0.1), (0.53, 0.02)], 72, sharp=60), steel, matrix=door, tint=0.6)
    kit.add(kit.lathe([(0.55, 0.06), (0.5, 0.075), (0.47, 0.03)], 60, sharp=60), cast_iron(), matrix=door, tint=0.4, density=0.7)
    # Behind the glass: water below, with clothes and suds.
    kit.add(kit.lathe([(0.52, 0.05), (0.42, 0.075), (0.22, 0.095), (0.0, 0.1)], 60), glass("#3f7fae", "#8cc9e6"), matrix=door, tint=0.5)
    washing = ((-0.24, -0.2, 0.36, 0.24, 20, "barn red"), (0.18, -0.24, 0.42, 0.24, -14, "sunshine"), (0.0, -0.02, 0.4, 0.22, 8, "blossom"), (-0.14, 0.14, 0.26, 0.17, -30, "leaf"), (0.27, 0.05, 0.25, 0.2, 35, "cream"))
    for x, y, wide, high, turn, colour in washing:
        kit.add(kit.ball((wide, high, 0.12), 26), plain(colour, 0.85, 40.0, 0.001), matrix=door @ Matrix.Translation((x, y, 0.085)) @ Matrix.Rotation(math.radians(turn), 4, "Z"), tint=0.55)
    if kit.detail != "low":
        for i in range(13):
            a, r = 2.4 * i, 0.08 + 0.026 * i
            size = 0.06 + 0.03 * (i * 5 % 4)
            kit.add(kit.ball((size, size, 0.07), 14), paint("#f3fbff", 0.1, edges=0), matrix=door @ Matrix.Translation((r * math.cos(a), r * math.sin(a), 0.13)), tint=0.7, density=0.6)
    for z in (-0.2, 0.2):
        kit.add(kit.rod(0.055, 0.17, 18, 0.015), steel, at=(-0.72, front - 0.03, 0.98 + z), tint=0.5, density=0.7)
    handle(kit, Matrix.Translation((0.66, front - 0.1, 0.98)), 0.34, steel, 0.08, 0.034, sideways=False)
    # A round flap for the filter, and pipes at the back.
    kit.add(kit.lathe([(0.0, 0.04), (0.1, 0.04), (0.12, 0.0)], 26, sharp=60), blue, matrix=upright((0.76, front, 0.32)), tint=0.6)
    kit.add(kit.box((1.6, 0.05, 1.5), 0.03, 2), enamel("sky"), at=(0, 0.95, 1.1), tint=0.4, density=0.4)
    for x, colour in ((-0.5, "barn red"), (-0.3, "sky")):
        kit.add(kit.tube([(x, 0.95, 1.9), (x, 1.02, 1.8), (x + 0.1, 1.02, 0.9), (x + 0.3, 0.98, 0.3)], [0.035, 0.035], segments=12, along=20), plain(colour if colour != "sky" else "charcoal", 0.6), tint=0.5, density=0.5)
