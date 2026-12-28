"""A traffic light on a striped pole, with hoods over its three lamps and a button for crossing."""

import math

from city import stone, stripes
from kit import material, metal, paint, plain


@material
def lens(n, colour, lit):
    """Coloured glass with a fine pattern. The mask is 1 in the middle."""
    at = n.attribute("local", vector=True)
    cells = n.add("ShaderNodeTexVoronoi", output="Distance", inputs={"Vector": at, "Scale": 34.0})
    shade = n.mix(n.smooth(cells, 0.1, 0.6, 0.0, 0.3), colour, n.darker(colour, 0.7))
    if lit:
        shade = n.mix(n.smooth(n.attribute("mask"), 0.1, 1.0, 0.0, 0.8), shade, "#fff3c0")
    return n.finish(shade, 0.16, height=cells, bump=0.003, creases=0.2)


def hood(kit, z):
    """A curved shade over a lamp: most of a tube, longer at the top."""
    count = kit.steps(20, 8)
    vertices, faces = [], []
    for i in range(count + 1):
        angle = math.radians(-28 + 236 * i / count)
        long = 0.1 + 0.13 * max(0.0, math.sin(angle)) ** 0.8
        for r in (0.178, 0.196):
            for y in (0.0, -long):
                vertices.append((r * math.cos(angle), y, r * math.sin(angle)))
    for i in range(count):
        a, b = 4 * i, 4 * i + 4
        faces += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    faces += [(0, 2, 3, 1), (4 * count, 4 * count + 1, 4 * count + 3, 4 * count + 2)]
    kit.add(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.006, 2, 45), plain("charcoal", 0.5), at=(0, -0.13, z), tint=0.6)


def build(kit):
    kit.add(kit.box((0.76, 0.76, 0.14), 0.035, 3), stone("#dccfb8"), at=(0, 0, 0.07), tint=0.5)
    dark = paint("charcoal", 0.42, edges=0.6)
    kit.add(kit.lathe([(0.0, 0.14), (0.2, 0.14), (0.205, 0.16), (0.2, 0.21), (0.12, 0.25), (0.09, 0.3)], 40, sharp=40), dark, tint=0.5)
    kit.add(kit.rod(0.078, 1.75, 32, 0.01), stripes("cream", "charcoal", 0.3, 0.4, 2), at=(0, 0, 1.08), tint=0.5, grain=2)

    # The button for people who want to cross.
    kit.add(kit.box((0.24, 0.17, 0.34), 0.035, 3), paint("sunshine", 0.35), at=(0, -0.13, 1.1), tint=0.5)
    kit.add(kit.rod(0.062, 0.05, 28, 0.014), metal(), at=(0, -0.22, 1.05), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.rod(0.042, 0.06, 24, 0.014), paint("barn red", 0.25), at=(0, -0.228, 1.05), turn=(90, 0, 0), tint=0.6)
    kit.add(kit.box((0.15, 0.02, 0.09), 0.008, 1), plain("#2a2630", 0.5), at=(0, -0.214, 1.19), tint=0.5)
    for x in (-0.035, 0.035):
        kit.add(kit.rod(0.02, 0.012, 16, 0.003), paint("#8fd06a" if x > 0 else "#7b4040", 0.2), at=(x, -0.226, 1.19), turn=(90, 0, 0), tint=0.7)

    # A cream-edged board with the case in front of it.
    kit.add(kit.box((0.72, 0.05, 1.3), 0.1, 5), paint("cream", 0.4), at=(0, 0.06, 2.33), tint=0.6)
    kit.add(kit.box((0.64, 0.06, 1.22), 0.08, 5), dark, at=(0, 0.045, 2.33), tint=0.4)
    kit.add(kit.box((0.46, 0.3, 1.16), 0.075, 4), dark, at=(0, -0.02, 2.33), tint=0.6)
    kit.add(kit.box((0.3, 0.26, 0.05), 0.02, 2), dark, at=(0, 0.0, 2.965), tint=0.7)
    for z, colour, lit in ((2.69, "barn red", True), (2.33, "sunshine", False), (1.97, "leaf", False)):
        rings = [(0.158 * math.cos(t), 0.05 * math.sin(t)) for t in [math.pi / 2 * i / 6 for i in range(7)]]
        data = kit.lathe([(0.158, -0.02), *rings[:-1], (0.0, 0.05)], 40, sharp=60)
        mask = [max(0.0, 1 - math.hypot(v.co.x, v.co.y) / 0.158) for v in data.vertices]
        kit.add(data, lens(colour, lit), mask=mask, at=(0, -0.17, z), turn=(90, 0, 0), tint=0.7, density=1.3)
        kit.add(kit.ring(0.166, 0.016, 40, 8), plain("charcoal", 0.5), at=(0, -0.172, z), turn=(90, 0, 0), tint=0.5)
        hood(kit, z)
    for z in (1.85, 2.8):
        kit.add(kit.box((0.2, 0.16, 0.06), 0.016, 2), dark, at=(0, 0.09, z), tint=0.7)
    kit.add(kit.box((0.32, 0.03, 0.9), 0.02, 2), dark, at=(0, 0.095, 2.33), tint=0.5)
