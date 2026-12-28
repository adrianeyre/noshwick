"""A wheel of cheese in red wax, with a wedge cut out of it."""

import math

from mathutils import Matrix

from kit import material, plain


@material
def cut_cheese(n):
    at = n.attribute("local", vector=True)
    shade = n.mix(n.smooth(n.noise(at, 4.0, 3.0), 0.3, 0.7), "#f6c544", "#fbd976")
    return n.finish(shade, 0.5, height=n.noise(at, 18.0, 3.0), bump=0.002, creases=0.4)


def sector(kit, inner, outer, low, high, start, end, radius):
    """Part of a ring that stands on the ground between two angles, in degrees."""
    count = kit.steps(76, 14)
    angles = [math.radians(start + (end - start) * i / count) for i in range(count + 1)]
    outline = [(outer * math.cos(a), outer * math.sin(a)) for a in angles]
    outline += [(inner * math.cos(a), inner * math.sin(a)) for a in reversed(angles)] if inner else [(0.0, 0.0)]
    data = kit.plate(outline, high - low, radius, 3)
    data.transform(Matrix.Translation((0, 0, (low + high) / 2)) @ Matrix.Rotation(-math.pi / 2, 4, "X"))
    return data


def build(kit):
    start, end = -62, 246
    wax = plain("barn red", 0.3, 14.0, 0.003)
    kit.add(sector(kit, 0, 0.398, 0.012, 0.378, start, end, 0.012), cut_cheese(), tint=0.5)
    # The wax on its side, top and foot, which is cut as cleanly as the cheese.
    kit.add(sector(kit, 0.385, 0.418, 0.0, 0.39, start, end, 0.013), wax, tint=0.5)
    for low, high in ((0.37, 0.398), (0.0, 0.02)):
        kit.add(sector(kit, 0, 0.405, low, high, start, end, 0.009), wax, tint=0.55)
    # A paper label on top.
    kit.add(kit.rod(0.2, 0.012, 48, 0.004), plain("cream", 0.6), at=(-0.03, 0.13, 0.4), tint=0.6)
    kit.add(kit.rod(0.155, 0.012, 44, 0.004), plain("sunshine", 0.55), at=(-0.03, 0.13, 0.403), tint=0.6)
    kit.add(kit.plate([(-0.09, -0.05), (0.09, -0.05), (0.09, 0.0), (-0.09, 0.055)], 0.012, 0.004, 1), plain("barn red", 0.45), at=(-0.03, 0.13, 0.406), turn=(-90, 0, 0), tint=0.6)
    # Holes in both cut faces.
    hole = plain("#d99a26", 0.6)
    for angle, side in ((start, -1), (end, 1)):
        face = Matrix.Rotation(math.radians(angle), 4, "Z")
        for i, (along, z, size) in enumerate(((0.1, 0.1, 0.05), (0.17, 0.27, 0.075), (0.25, 0.13, 0.085), (0.32, 0.29, 0.055), (0.34, 0.1, 0.045), (0.08, 0.3, 0.04))[: kit.pick(6, 6, 3)]):
            kit.add(kit.ball((size, 0.012, size * 0.9), 18), hole, matrix=face @ Matrix.Translation((along, side * 0.001, z)), tint=0.4 + 0.05 * i)
