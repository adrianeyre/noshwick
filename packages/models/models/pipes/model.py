"""Three wide drainage pipes with collars, chocked on timber and strapped together."""

import math

from building_site import concrete
from kit import metal, paint, plain, wood
from shop import put, spot


def build(kit):
    look, inside = paint("#d9703a", 0.4, edges=0.45), plain("#6d3a26", 0.7)
    outer, inner = 0.29, 0.235
    # One pipe with a wide collar at one end and a rounded rim at the other.
    shape = [(inner, -1.62), (outer - 0.012, -1.635), (outer, -1.62), (outer, 1.28), (outer + 0.05, 1.33), (outer + 0.055, 1.6), (outer + 0.04, 1.64), (inner + 0.02, 1.64), (inner, 1.6)]
    places = [((0, -0.325, 0.375), 0, 0.45), ((0.03, 0.325, 0.375), 180, 0.55), ((-0.03, 0.0, 0.85), 0, 0.6)]
    for (x, y, z), turn, tint in places:
        lie = spot((x, y, z * 0.955), (0, 90, turn))
        put(kit, lie, kit.lathe(shape, 56, sharp=50), look, tint=tint)
        put(kit, lie, kit.lathe([(inner, 1.6), (inner - 0.002, 0.0), (inner, -1.62)], 40), inside, tint=0.4, density=0.7)
        for along in kit.pick((-1.0, -0.4, 0.2, 0.8), (-1.0, -0.1, 0.8), ()):
            put(kit, lie, kit.ring(outer - 0.004, 0.014, 56, 6), look, (0, 0, along), tint=tint)
    for x in (-1.0, 1.0):
        kit.add(kit.box((0.16, 1.24, 0.09), 0.018, 2), wood("dark oak"), at=(x, 0, 0.045), tint=0.4)
        for side in (-1, 1):
            kit.add(kit.plate([(-0.1, 0), (0.1, 0), (0.1 * -side, 0.17)], 0.16, 0.014, 2), wood("oak"), at=(x, side * 0.59 - side * 0.02, 0.085), turn=(0, 0, 90), tint=0.6)
    # A strap follows the outline of all three.
    reach = outer + 0.012
    for x in (-0.55, 0.55):
        points = []
        for (cy, cz), start, end in (((-0.325, 0.358), 270, 150), ((0, 0.812), 150, 30), ((0.325, 0.358), 30, -90)):
            steps = kit.pick(12, 7, 4)
            for i in range(steps + 1):
                a = math.radians(start + (end - start) * i / steps)
                points.append((cy + reach * math.cos(a), cz + reach * math.sin(a)))
        points.append(points[0])
        vertices, faces = [], []
        for y, z in points:
            for side, lift in ((-0.04, 0.0), (0.04, 0.0)):
                vertices.append((x + side, y, z))
        for i in range(len(points) - 1):
            a = i * 2
            faces.append((a, a + 2, a + 3, a + 1))
        band = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.014, "offset": 1.0}))
        band.set_sharp_from_angle(angle=math.radians(50))
        kit.add(band, plain("sunshine", 0.55), tint=0.5)
        kit.add(kit.box((0.12, 0.05, 0.1), 0.018, 2), metal("steel", 0.3), at=(x, -0.42, 0.64), turn=(28, 0, 0), tint=0.6)
