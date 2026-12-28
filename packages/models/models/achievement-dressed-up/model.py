"""An award: a top hat on a stand, with a silk band, a feather and a spotted bow tie."""

import math

from awards import Group, TOP, everything, gold, leaf, leaf_skin, place, plinth, star
from bedroom import dots
from kit import material, paint


@material
def silk(n, colour, sheen):
    """Brushed silk plush, which shines along its nap."""
    at = n.attribute("local", vector=True)
    nap = n.noise(n.stretch(at, (2.0, 2.0, 30.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(nap, 0.3, 0.7, 0.0, 0.5), colour, sheen)
    return n.finish(shade, 0.36, height=nap, bump=0.0008, edges=0.4, creases=0.3)


def build(kit):
    plinth(kit, "duck egg")
    group, shine = everything(kit), gold()
    stand = [(0.0, 0.0), (0.21, 0.0), (0.21, 0.02), (0.13, 0.045), (0.055, 0.1), (0.04, 0.2), (0.042, 0.32), (0.07, 0.38), (0.16, 0.42), (0.17, 0.44), (0.0, 0.45)]
    group.add(kit.lathe(stand, 64, sharp=50), shine, at=(0, 0, TOP - 0.004), tint=0.6)

    hat = Group(kit, place((0.0, 0.0, TOP + 0.47), x=7, y=-9))
    black = silk("#2f3a55", "#53648c")
    # Its sides curve in, and it is wider at the top.
    side = [(0.262, 0.03), (0.25, 0.08), (0.24, 0.18), (0.243, 0.29), (0.258, 0.39), (0.276, 0.455), (0.275, 0.474), (0.262, 0.482), (0.2, 0.484), (0.0, 0.486)]
    hat.add(kit.lathe(list(reversed(side)), 96, sharp=60), black, tint=0.5, grain=2)
    # The brim rolls up at both sides.
    around, rings = kit.pick(104, 56, 24), kit.pick(12, 7, 3)
    vertices, faces = [], []
    for ring in range(rings + 1):
        s = ring / rings
        for i in range(around):
            a = 2 * math.pi * i / around
            r = 0.225 + 0.2 * s
            roll = 0.1 * s**2.2 * math.cos(a) ** 2 - 0.03 * s**2 * math.sin(a) ** 2
            vertices.append((r * math.cos(a) * (1 - 0.06 * s * s * math.cos(a) ** 2), r * math.sin(a), roll + 0.02))
    for ring in range(rings):
        for i in range(around):
            j = (i + 1) % around
            faces.append((ring * around + i, (ring + 1) * around + i, (ring + 1) * around + j, ring * around + j))
    brim = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.022, "offset": 0.0}))
    brim.shade_smooth()
    hat.add(brim, black, tint=0.6)
    edge = [vertices[rings * around + i] for i in range(0, around, max(1, around // 26))]
    hat.add(kit.tube([*edge, edge[0]], [0.0145, 0.0145], segments=12, along=104), shine, tint=0.6)
    hat.add(kit.lathe([(0.262, 0.15), (0.2655, 0.14), (0.2745, 0.045), (0.27, 0.035), (0.24, 0.035), (0.24, 0.15), (0.262, 0.15)], 96, sharp=50), paint("barn red", 0.3, edges=0.0), tint=0.6)
    # A buckle with a star, and a feather with two leaves tucked behind it.
    hat.add(star(kit, 0.082, 0.034, 0.5, soft=0.004), shine, at=(0.0, -0.272, 0.095), tint=0.75)
    for turn, long, look in ((-52, 0.36, leaf_skin("#3b86c4", "#8fd0ea")), (-74, 0.27, leaf_skin("#e09a1c", "#ffd76a")), (-30, 0.22, leaf_skin())):
        blade, veins = leaf(kit, long, long * 0.32, 0.16)
        hat.add(blade, look, matrix=place((0.17, -0.225, 0.1), z=36) @ place(y=turn) @ place(x=78), mask=veins, tint=0.6)

    # The bow tie.
    tie = Group(kit, place((0, -0.085, TOP + 0.235), x=-6))
    spots = dots("#c93a2b", "#fff3d8", 0.062, 0.27)
    across, up = kit.pick(22, 12, 6), kit.pick(16, 8, 4)
    for way in (-1, 1):
        vertices, faces = [], []
        for face in (-1, 1):
            for i in range(across + 1):
                s = i / across
                tall = 0.034 + 0.082 * s**0.8
                for j in range(up + 1):
                    t = 2 * j / up - 1
                    puff = 0.052 * math.sin(math.pi * min(1, s * 0.93 + 0.07)) ** 0.7 * (1 - t**4) ** 0.6
                    fold = 0.008 * math.cos(t * 7) * (1 - s)
                    vertices.append((way * (0.018 + 0.235 * s + 0.016 * t * t * s), face * (puff + 0.004) - face * fold, tall * t))
        row = up + 1
        half = (across + 1) * row
        for f in (0, 1):
            for i in range(across):
                for j in range(up):
                    a = f * half + i * row + j
                    faces.append((a, a + row, a + row + 1, a + 1))
        rim = [i * row for i in range(across + 1)] + [across * row + j for j in range(1, up + 1)] + [i * row + up for i in range(across - 1, -1, -1)] + [j for j in range(up - 1, 0, -1)]
        faces += [(rim[k], rim[(k + 1) % len(rim)], rim[(k + 1) % len(rim)] + half, rim[k] + half) for k in range(len(rim))]
        data = kit.clean(kit.mesh(vertices, faces))
        tie.add(data, spots, tint=0.6)
    tie.add(kit.box((0.072, 0.1, 0.092), 0.024, 5), spots, tint=0.7)
