"""A tall oval mirror that tilts in an oak stand."""

import math

from bedroom import heart, knob, silver
from kit import metal, paint, wood
from shop import put, spot


def build(kit):
    oak, brass = wood("oak", roughness=0.48), metal("sunshine", 0.26, 0.85)
    wide, high, middle = 0.86, 1.42, 2.16
    count = kit.steps(76, 20)
    oval = lambda grow: [((wide + grow) * math.cos(2 * math.pi * i / count), (high + grow) * math.sin(2 * math.pi * i / count)) for i in range(count)]
    tilt = spot((0, 0, middle), (-5, 0, 0))
    put(kit, tilt, kit.plate(oval(0.0), 0.05, 0.004, 1), silver(), (0, -0.02, 0), tint=0.5, density=0.5)
    put(kit, tilt, kit.plate(oval(0.03), 0.06, 0.02, 2), oak, (0, 0.045, 0), tint=0.4, grain=2)
    # The frame: a rounded rim that follows the oval.
    around, ring = kit.steps(76, 20), kit.steps(14, 6)
    vertices = [((wide + 0.05 + 0.085 * math.cos(b)) * math.cos(a), 0.085 * math.sin(b), (high + 0.05 + 0.085 * math.cos(b)) * math.sin(a)) for a in [2 * math.pi * i / around for i in range(around)] for b in [2 * math.pi * j / ring for j in range(ring)]]
    faces = [(i * ring + j, i * ring + (j + 1) % ring, ((i + 1) % around) * ring + (j + 1) % ring, ((i + 1) % around) * ring + j) for i in range(around) for j in range(ring)]
    put(kit, tilt, kit.mesh(vertices, faces), oak, tint=0.55, grain=2)
    put(kit, tilt, kit.plate(heart(0.42), 0.12, 0.03, 3), paint("barn red", 0.35), (0, -0.03, high + 0.09), tint=0.6)
    for x in (-1.09, 1.09):
        side = math.copysign(1, x)
        # A turned post on a curved foot.
        post = [(0.0, 0.2), (0.09, 0.2), (0.09, 0.34), (0.055, 0.42), (0.075, 0.6), (0.05, 0.78), (0.062, 1.3), (0.05, 1.9), (0.085, 1.98), (0.085, 2.32), (0.05, 2.4), (0.045, 2.52), (0.085, 2.62), (0.06, 2.72), (0.0, 2.75)]
        kit.add(kit.lathe(post, 28, sharp=60), oak, at=(x, 0, 0), tint=0.5, grain=2)
        kit.add(kit.tube([(x, -0.6, 0.075), (x, -0.4, 0.13), (x, -0.15, 0.26), (x, 0, 0.3), (x, 0.15, 0.26), (x, 0.4, 0.13), (x, 0.6, 0.075)], [0.07, 0.085, 0.1, 0.085, 0.07], segments=18, along=30), oak, tint=0.55, grain=1)
        for y in (-0.6, 0.6):
            kit.add(kit.ball((0.15, 0.15, 0.13), 22), brass, at=(x, y, 0.066), tint=0.55)
        knob(kit, spot((x + side * 0.07, 0, middle), (0, 0, side * 90)), 0.075, brass)
        kit.add(kit.rod(0.03, 0.2, 16, 0.006), brass, at=(x - side * 0.12, 0, middle), turn=(0, 90, 0), tint=0.5)
    kit.add(kit.rod(0.05, 2.16, 22, 0.01), oak, at=(0, 0, 0.42), turn=(0, 90, 0), tint=0.5)
