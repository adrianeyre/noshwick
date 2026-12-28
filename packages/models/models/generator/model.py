"""A green generator on a two-wheeled trailer, with louvres, a control panel and an exhaust."""

import math

from mathutils import Matrix

from building_site import beam, iron, pole
from city import arch, wheels
from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    green, cream, dark, steel = paint("leaf", 0.3, edges=0.45), paint("cream", 0.35), plain("charcoal", 0.5), metal("steel", 0.3)
    wheels(kit, 0.3, 0.2, [(0.58, 0.18), (-0.58, 0.18)], hub="cream", cap="barn red")
    kit.add(kit.box((0.96, 1.5, 0.14), 0.03, 2), iron(), at=(0, 0.16, 0.36), tint=0.4)
    kit.add(kit.box((1.0, 1.42, 0.84), 0.12, 6), green, at=(0, 0.2, 0.84), tint=0.5)
    kit.add(kit.box((1.03, 1.45, 0.05), 0.02, 2), cream, at=(0, 0.2, 0.62), tint=0.6)
    kit.add(kit.box((0.8, 1.16, 0.06), 0.028, 3), green, at=(0, 0.2, 1.27), tint=0.62)
    for side in (-1, 1):
        # A mudguard over each wheel.
        count = kit.steps(14, 6)
        points = [(math.cos(math.pi * (0.03 + 0.94 * i / count)), math.sin(math.pi * (0.03 + 0.94 * i / count))) for i in range(count + 1)]
        outline = [(0.39 * c, 0.39 * s) for c, s in points] + [(0.35 * c, 0.35 * s) for c, s in reversed(points)]
        kit.add(kit.plate(outline, 0.24, 0.014, 2), green, at=(side * 0.58, 0.18, 0.3), turn=(0, 0, 90), tint=0.6)
        # Louvres.
        kit.add(kit.box((0.03, 0.62, 0.36), 0.012, 2), dark, at=(side * 0.495, 0.34, 0.9), tint=0.4)
        for i in range(kit.pick(6, 5, 3)):
            step = 0.36 / kit.pick(6, 5, 3)
            kit.add(kit.box((0.05, 0.6, 0.03), 0.01, 1), green, at=(side * 0.507, 0.34, 0.735 + step * (i + 0.5)), turn=(0, side * 28, 0), tint=0.65, density=0.8)
        for y in (-0.36, 0.76):
            kit.add(kit.box((0.035, 0.07, 0.11), 0.012, 2), steel, at=(side * 0.505, y, 1.12), tint=0.6)
    # The panel at the front: dials, sockets and a red button.
    kit.add(kit.box((0.72, 0.05, 0.44), 0.025, 3), cream, at=(0, -0.51, 0.93), tint=0.6)
    for x in (-0.2, 0.02):
        put(kit, spot((x, -0.545, 1.02), (90, 0, 0)), kit.rod(0.085, 0.03, 28, 0.01), dark, tint=0.5)
        put(kit, spot((x, -0.562, 1.02), (90, 0, 0)), kit.rod(0.065, 0.012, 24, 0.003), paint("#fbf6ea", 0.3), tint=0.7)
        if kit.detail == "high":
            put(kit, spot((x, -0.572, 1.03), (0, 34, 0)), kit.box((0.012, 0.008, 0.06), 0.003, 1), paint("barn red", 0.3), tint=0.6)
    kit.add(kit.rod(0.055, 0.06, 24, 0.018), paint("barn red", 0.22), at=(0.23, -0.55, 1.02), turn=(90, 0, 0), tint=0.6)
    for x, colour in ((-0.21, "sky"), (0.0, "sky"), (0.21, "sunshine")):
        kit.add(kit.box((0.14, 0.05, 0.12), 0.02, 2), paint(colour, 0.35), at=(x, -0.54, 0.82), tint=0.5)
    # Round the back, a grille over the fan.
    kit.add(kit.rod(0.27, 0.05, 40, 0.014), dark, at=(0, 0.905, 0.88), turn=(90, 0, 0), tint=0.4)
    for r in kit.pick((0.09, 0.17, 0.25), (0.13, 0.25), ()):
        kit.add(kit.ring(r, 0.012, 36, 6), steel, at=(0, 0.935, 0.88), turn=(90, 0, 0), tint=0.6)
    # The exhaust and a ring to lift it by.
    kit.add(kit.tube([(0.26, 0.55, 1.2), (0.26, 0.55, 1.38), (0.26, 0.6, 1.45), (0.26, 0.7, 1.48)], [0.045, 0.045], segments=14, along=14), steel, tint=0.5)
    kit.add(kit.ring(0.08, 0.02, 28, 9), steel, at=(0, 0.1, 1.36), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.07, 0.05, 20, 0.014), dark, at=(-0.26, -0.18, 1.31), tint=0.5)
    # The tow bar, its hitch and a jockey wheel.
    for side in (-1, 1):
        beam(kit, (side * 0.36, -0.5, 0.37), (0, -0.92, 0.37), 0.08, 0.08, iron(), 0.02, 0.5)
    kit.add(kit.box((0.14, 0.2, 0.1), 0.035, 3), steel, at=(0, -0.93, 0.39), tint=0.5)
    pole(kit, (0.13, -0.78, 0.1), (0.13, -0.78, 0.62), 0.028, steel, (12, 8, 5))
    kit.add(kit.rod(0.09, 0.06, 26, 0.02), dark, at=(0.13, -0.78, 0.09), turn=(0, 90, 0), tint=0.5)
