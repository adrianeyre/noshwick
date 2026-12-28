"""A crusty loaf with scored cuts on top and two slices cut from one end."""

import math

from mathutils import Matrix

from kitchen import crumb


def outline(steps, scale=1.0, sink=0.0):
    """An end view of the loaf: a flat foot, straight sides and a round top that swells over them."""
    points = [(-0.25, 0.0), (0.25, 0.0), (0.275, 0.05), (0.27, 0.3)]
    points += [(0.31 * math.cos(math.pi * (0.02 + 0.96 * i / steps)), 0.42 + 0.26 * math.sin(math.pi * (0.02 + 0.96 * i / steps))) for i in range(steps + 1)]
    points += [(-0.27, 0.3), (-0.275, 0.05)]
    return [(x * scale, 0.32 + (z - 0.32) * scale - sink) for x, z in points]


def build(kit):
    dough = crumb("#f3d9a4", "#c07a35")
    steps = kit.pick(18, 10, 6)
    whole = kit.plate(outline(steps), 0.8, 0.055, 4)
    kit.add(whole, dough, at=(0.18, 0, 0), turn=(0, 0, 90), mask=1.0, tint=0.5)
    kit.add(kit.plate(outline(steps, 0.9), 0.03, 0.008, 1), dough, at=(-0.216, 0, 0), turn=(0, 0, 90), mask=0.0, tint=0.7)
    # Two slices lean away from the cut.
    for x, lean, tint in ((-0.315, -7, 0.55), (-0.475, -15, 0.6)):
        way = Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.radians(lean), 4, "Y") @ Matrix.Rotation(math.pi / 2, 4, "Z")
        kit.add(kit.plate(outline(steps), 0.085, 0.026, 2), dough, matrix=way, mask=1.0, tint=tint)
        kit.add(kit.plate(outline(steps, 0.9), 0.102, 0.008, 1), dough, matrix=way, mask=0.0, tint=0.7)
    # Pale cuts across the top, where it split open in the oven.
    for i, x in enumerate((-0.02, 0.18, 0.38)):
        points = [(x - 0.07, -0.2, 0.594), (x - 0.02, -0.08, 0.668), (x + 0.02, 0.08, 0.668), (x + 0.07, 0.2, 0.594)]
        kit.add(kit.tube(points, [0.008, 0.04, 0.04, 0.008], segments=12, along=14), dough, mask=0.15, tint=0.5 + 0.1 * i)
