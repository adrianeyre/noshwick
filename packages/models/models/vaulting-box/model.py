"""A gym's vaulting box: four tapering oak sections with hand holes and a padded leather top."""

import math

from kit import metal, plain, wood
from school import canvas


def build(kit):
    leather = canvas("#b5532a", 0.5)
    level, sections = 0.06, [0.3, 0.27, 0.25, 0.23]
    width, long = lambda z: 1.18 - 0.36 * z / 1.2, lambda z: 1.98 - 0.42 * z / 1.2
    for index, high in enumerate(sections):
        low, top = level, level + high - 0.012
        steps = 1
        vertices = []
        for z in (low, top):
            w, d = width(z) / 2, long(z) / 2
            vertices += [(-w, -d, z), (w, -d, z), (w, d, z), (-w, d, z)]
        data = kit.mesh(vertices, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (0, 3, 2, 1), (4, 5, 6, 7)], smooth=False)
        kit.add(kit.soften(data, 0.022, 3), wood("oak" if index % 2 else "straw", roughness=0.5), tint=0.4 + 0.15 * index, grain=1)
        mid = (low + top) / 2
        lean = math.degrees(math.atan(0.18 / 1.2))
        for side in (-1, 1):
            # A dark slot to lift each section by, with a rim.
            kit.add(kit.box((0.34, 0.03, 0.085), 0.014, 3), plain("#4a2a18", 0.9), at=(0, side * (long(mid) / 2 - 0.006), mid), turn=(side * lean, 0, 0), tint=0.4, density=0.7)
            kit.add(kit.box((0.026, 0.42, 0.085), 0.012, 3), plain("#4a2a18", 0.9), at=(side * (width(mid) / 2 - 0.004), 0, mid), turn=(0, -side * lean, 0), tint=0.4, density=0.7)
            for y in (-0.72, 0.72):
                scale = long(mid) / 1.98
                kit.add(kit.box((0.03, 0.11, high * 0.7), 0.01, 2), metal("steel", 0.35), at=(side * (width(mid) / 2 + 0.002), y * scale, mid + 0.02), turn=(0, -side * lean, 0), tint=0.5, density=0.6)
        level += high
    for x in (-0.48, 0.48):
        for y in (-0.86, 0.86):
            kit.add(kit.rod(0.05, 0.07, 16, 0.014), plain("charcoal", 0.8), at=(x, y, 0.035), density=0.5)
    # The padded top, with a row of brass studs.
    kit.add(kit.box((0.9, 1.64, 0.06), 0.02, 2), wood("dark oak"), at=(0, 0, level + 0.02), tint=0.5)
    kit.add(kit.box((0.88, 1.62, 0.26), 0.11, 6), leather, at=(0, 0, level + 0.13), tint=0.6)
    if kit.detail != "low":
        stud = None
        for side in (-1, 1):
            for i in range(11):
                spot = (side * 0.448, -0.7 + i * 0.14, level + 0.075)
                ball = kit.ball((0.03, 0.04, 0.04), 10)
                kit.add(ball, metal("sunshine", 0.3), at=spot, tint=0.6, density=0.5)
