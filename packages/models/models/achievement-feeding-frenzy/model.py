"""An award: a whirlwind that has caught an apple, a carrot, a doughnut, a strawberry and a wedge of cheese."""

import math

from mathutils import Vector

from awards import Group, TOP, baked, everything, fruit, gold, leaf, leaf_skin, place, plinth, sauce
from kit import material, paint, plain


@material
def wind(n):
    """Pale ridges and deeper hollows."""
    at = n.attribute("local", vector=True)
    lines = n.noise(n.stretch(at, (3.0, 3.0, 12.0)), 2.0, 2.0)
    shade = n.mix(n.smooth(n.attribute("mask"), 0.15, 0.85), "#4fa3b8", "#eefaf6")
    return n.finish(shade, 0.3, height=lines, bump=0.0015, creases=0.4)


def build(kit):
    plinth(kit, "deep leaf")
    group, shine = everything(kit), gold()
    high, turns = 1.02, 5.2
    around, rows = kit.pick(56, 34, 16), kit.pick(80, 44, 18)
    vertices, faces, mask = [], [], []
    for row in range(rows + 1):
        s = row / rows
        # It sways a little on its way up.
        cx, cy = 0.05 * math.sin(s * 5.2), 0.03 * math.sin(s * 4 + 1) - 0.02
        r = 0.055 + 0.27 * s**1.35 + 0.075 * math.exp(-((s / 0.05) ** 2))
        for i in range(around):
            a = 2 * math.pi * i / around
            wave = 0.5 + 0.5 * math.cos(a + 2 * math.pi * turns * s**0.8)
            ridge = wave**1.6
            reach = r * (0.83 + 0.3 * ridge)
            vertices.append((cx + reach * math.cos(a), cy + reach * math.sin(a), TOP - 0.004 + high * s + 0.03 * ridge * s))
            mask.append(ridge)
    for row in range(rows):
        for i in range(around):
            j = (i + 1) % around
            faces.append((row * around + i, row * around + j, (row + 1) * around + j, (row + 1) * around + i))
    # A hollow at the top.
    last = rows * around
    for depth, share in ((0.02, 0.76), (0.06, 0.58), (0.11, 0.3), (0.13, 0.0)):
        start = len(vertices)
        for i in range(around):
            x, y, z = vertices[last + i]
            cx, cy = 0.05 * math.sin(5.2), 0.03 * math.sin(5) - 0.02
            vertices.append((cx + (x - cx) * share, cy + (y - cy) * share, TOP + high - depth))
            mask.append(mask[last + i] * share * 0.6)
        before = start - around if start != last + around else last
        faces += [(before + i, before + (i + 1) % around, start + (i + 1) % around, start + i) for i in range(around)]
    # Closed below, so that it is clear which side is out.
    faces.append(tuple(range(around)))
    lookup = {tuple(round(c, 4) for c in v): m for v, m in zip(vertices, mask)}
    data = kit.triangulated(kit.clean(kit.mesh(vertices, faces)))
    # The hollow can confuse Blender about which side is out, which is away from the middle.
    if sum(p.normal.dot(Vector((p.center.x, p.center.y, 0))) * p.area for p in data.polygons) < 0:
        data.flip_normals()
    group.add(data, wind(), mask=[lookup.get(tuple(round(c, 4) for c in v.co), 0.3) for v in data.vertices], tint=0.5, density=1.2)
    # Streams of air round it.
    for level, reach, start, sweep in ((0.3, 0.27, 190, 200), (0.62, 0.36, 20, 210), (0.88, 0.45, 200, 190)):
        path = [(reach * math.cos(math.radians(start + sweep * i / 8)), reach * math.sin(math.radians(start + sweep * i / 8)), TOP + high * level + 0.09 * i / 8) for i in range(9)]
        group.add(kit.tube(path, [0.002, 0.013, 0.016, 0.013, 0.002], segments=12, along=44), shine, tint=0.6)

    apple = Group(kit, place((-0.34, -0.2, TOP + 0.5), x=10, y=-24, size=0.27))
    rows = kit.pick(26, 16, 8)
    line = [((0.41 * math.sin(a) ** 0.82 * (1 + 0.1 * math.cos(a))) if 0 < i < rows else 0.0, 0.375 * math.cos(a) - (0.13 if math.cos(a) > 0 else -0.09) * math.exp(-(((0.41 * math.sin(a)) / 0.13) ** 2))) for i, a in [(i, math.pi * i / rows) for i in range(rows + 1)]]
    apple.add(kit.lathe(line, 48, sharp=180), fruit("#c9202a", "#f0a63c"), tint=0.5, grain=2)
    apple.add(kit.tube([(0, 0, 0.2), (0.0, 0, 0.36), (0.08, 0, 0.5)], [0.03, 0.028, 0.045], segments=12, along=8), plain("#6b4526", 0.7), tint=0.5)
    blade, veins = leaf(kit, 0.34, 0.2)
    apple.add(blade, leaf_skin(), at=(0, 0, 0.36), turn=(0, -15, 200), mask=veins, tint=0.6)

    carrot = Group(kit, place((0.36, -0.17, TOP + 0.42), x=-20, y=38, z=10))
    ridges = lambda angle, share: 1 + 0.045 * max(0.0, math.sin(share * 62)) ** 6
    carrot.add(kit.tube([(0, 0, 0.13), (0, 0, 0.05), (0.004, 0, -0.08), (0.0, 0, -0.2)], [0.045, 0.064, 0.048, 0.006], segments=24, along=36, ridges=lambda a, s: ridges(a, s)), paint("pumpkin", 0.4, edges=0.0), tint=0.6)
    for turn in range(5):
        blade, veins = leaf(kit, 0.15, 0.042, 0.1)
        carrot.add(blade, leaf_skin(), at=(0, 0, 0.115), turn=(0, -72, turn * 72), mask=veins, tint=0.6)

    ring = Group(kit, place((0.33, -0.16, TOP + 0.9), x=58, z=24))
    ring.add(kit.ring(0.082, 0.05, 40, 16), baked("#eebb70", "#c47a32"), mask=0.3, tint=0.5)
    icing = kit.ring(0.082, 0.053, 40, 16)
    for v in icing.vertices:
        a = math.atan2(v.co.y, v.co.x)
        v.co.z = max(v.co.z, 0.006 + 0.012 * math.sin(6 * a)) + 0.002
    ring.add(icing, sauce("#ef8f9c", 0.16), tint=0.6)
    if kit.detail == "high":
        colours = ("sunshine", "sky", "cream")
        for k, colour in enumerate(colours):
            mine = [place((0.082 * math.cos(a) + 0.02 * math.cos(i * 2.1), 0.082 * math.sin(a) + 0.02 * math.sin(i * 2.1), 0.053), y=90, z=i * 67) for i in range(k, 21, 3) for a in [2 * math.pi * i / 21]]
            ring.copies(kit.ball((0.0095, 0.0095, 0.026), 8), paint(colour, 0.3, edges=0.0), mine, tint=0.6, density=0.8)

    berry = Group(kit, place((-0.36, -0.13, TOP + 0.98), x=16, y=24))
    steps = kit.pick(18, 10, 6)
    shape = [(0.082 * math.sin(math.pi * s) ** 0.72 * (1 - 0.45 * s**1.6) if 0 < s < 1 else 0.0, 0.075 - 0.18 * s) for s in [i / steps for i in range(steps + 1)]]
    berry.add(kit.lathe(shape, 40, sharp=180), sauce("#d3202c", 0.22), tint=0.6)
    if kit.detail == "high":
        seeds = []
        for i in range(24):
            s, a = 0.16 + 0.7 * (i + 0.5) / 24, i * 2.4
            r = 0.082 * math.sin(math.pi * s) ** 0.72 * (1 - 0.45 * s**1.6)
            seeds.append(place((r * math.cos(a), r * math.sin(a), 0.075 - 0.18 * s), z=math.degrees(a)))
        berry.copies(kit.ball((0.006, 0.0075, 0.012), 8), paint("sunshine", 0.4, edges=0.0), seeds, tint=0.7, density=0.7)
    for turn in range(6):
        blade, veins = leaf(kit, 0.078, 0.036, -0.1)
        berry.add(blade, leaf_skin(), at=(0, 0, 0.074), turn=(0, 8, turn * 60), mask=veins, tint=0.6)

    wedge = Group(kit, place((0.02, -0.36, TOP + 0.75), x=14, y=-14, z=20))
    block = kit.plate([(-0.12, -0.05), (0.12, -0.05), (0.12, 0.0), (0.12, 0.055), (-0.12, -0.03)], 0.12, 0.009, 3)
    wedge.add(block, paint("#ffc93f", 0.35, edges=0.0), tint=0.6)
    for x, z, size in ((0.07, -0.012, 0.045), (0.0, -0.028, 0.034), (0.095, 0.024, 0.026)):
        wedge.add(kit.lathe([(0.0, 0.004), (size * 0.36, 0.004), (size * 0.5, 0.001), (size * 0.5, -0.01), (0.0, -0.01)], 24, sharp=60), paint("#d9932a", 0.5, edges=0.0), at=(x, -0.06, z), turn=(90, 0, 0), tint=0.4)
