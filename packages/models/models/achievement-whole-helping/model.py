"""An award: a whole cherry pie with a woven lattice and five cherries, on a golden stand."""

import math

from mathutils import Matrix

from awards import Group, TOP, baked, cherry, everything, gold, place, plinth, sauce
from kit import paint


def build(kit):
    plinth(kit, "duck egg")
    base, shine = everything(kit), gold()
    # The stand: a stem, and a rest that holds the pie towards the front.
    stem = [(0.0, 0.0), (0.2, 0.0), (0.2, 0.02), (0.1, 0.05), (0.05, 0.1), (0.045, 0.2), (0.07, 0.24), (0.0, 0.26)]
    base.add(kit.lathe(stem, 56, sharp=50), shine, at=(0, 0.1, TOP - 0.004), tint=0.6)
    pie = Group(kit, place((0, 0.03, TOP + 0.4), x=50))
    pie.add(kit.lathe([(0.0, -0.11), (0.2, -0.11), (0.22, -0.095), (0.2, -0.075), (0.0, -0.075)], 56, sharp=50), shine, tint=0.6)
    radius = 0.42
    # A fluted dish.
    steps = kit.pick(200, 100, 36)
    line = [(0.0, -0.08), (0.27, -0.08), (0.3, -0.07), (0.4, 0.045), (0.425, 0.05), (0.42, 0.062), (0.39, 0.055), (0.0, 0.0)]
    vertices, faces = [], []
    for r, z in line:
        for i in range(steps):
            a = 2 * math.pi * i / steps
            wave = 1 + (0.022 * math.cos(26 * a) if r > 0.28 else 0)
            vertices.append((r * wave * math.cos(a), r * wave * math.sin(a), z))
    for ring in range(len(line) - 1):
        for i in range(steps):
            j = (i + 1) % steps
            faces.append((ring * steps + i, ring * steps + j, (ring + 1) * steps + j, (ring + 1) * steps + i))
    data = kit.clean(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(60))
    pie.add(data, paint("sky", 0.18, edges=0.0), tint=0.5)
    dome = lambda x, y: 0.05 + 0.055 * max(0.0, 1 - (x * x + y * y) / 0.36**2)
    # The filling, with cherries that just show through.
    pie.add(kit.lathe([(0.0, 0.082), (0.1, 0.078), (0.2, 0.066), (0.3, 0.048), (0.375, 0.03), (0.375, 0.0), (0.0, 0.0)], 64, sharp=180), sauce("#a5121c"), tint=0.6)
    if kit.detail != "low":
        spots = [place((r * math.cos(a), r * math.sin(a), dome(r * math.cos(a), r * math.sin(a)) - 0.018)) for count, r in ((1, 0), (6, 0.12), (13, 0.235), (17, 0.32)) for a in [2 * math.pi * i / count + r * 9 for i in range(count)]]
        pie.copies(kit.ball((0.09, 0.09, 0.07), 12), sauce("#bb1822"), spots, tint=0.6)
    # The lattice goes over and under itself.
    along = kit.pick(34, 20, 6)
    rows = [-0.27, -0.162, -0.054, 0.054, 0.162, 0.27]
    for way in (0, 1):
        for index, row in enumerate(rows):
            half = math.sqrt(0.372**2 - row**2)
            top, under = [], []
            for i in range(along + 1):
                s = -half + 2 * half * i / along
                x, y = (s, row) if way == 0 else (row, s)
                weave = math.cos(math.pi * (s + 0.054) / 0.108 + math.pi * (index + way)) * 0.0135
                lift = dome(x, y) + 0.006 + weave
                top.append((s, lift + 0.024))
                under.append((s, lift))
            strip = kit.plate([*under, *reversed(top)], 0.066, 0.009, 2)
            brown = [0.25 + 0.5 * min(1.0, max(0.0, (v.co.z - 0.09) * 14)) for v in strip.vertices]
            matrix = Matrix.Translation((0, row, 0)) if way == 0 else Matrix.Translation((row, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z")
            pie.add(strip, baked("#f0c176", "#bb6a25", 0.42), matrix=matrix, mask=brown, tint=0.35 + 0.08 * index, grain=0)
    # The crimped edge.
    pie.add(kit.ring(0.385, 0.032, 80, 12), baked("#f0c176", "#bb6a25", 0.42), at=(0, 0, 0.066), mask=0.35, tint=0.5)
    count = kit.pick(34, 34, 14)
    pie.copies(kit.ball((0.098, 0.05, 0.062), 14), baked("#f0c176", "#bb6a25", 0.42), [place((0.386 * math.cos(a), 0.386 * math.sin(a), 0.08), z=math.degrees(a) + 24) for a in [2 * math.pi * i / count for i in range(count)]], mask=0.5, tint=0.6)
    for i in range(5):
        a = 2 * math.pi * i / 5 + math.pi / 2
        x, y = 0.175 * math.cos(a), 0.175 * math.sin(a)
        cherry(kit, pie, (x, y, dome(x, y) + 0.075), 0.105, stem=False)
    pie.add(kit.plate([(0.05 * math.sin(a) * (1 if i % 2 == 0 else 0.5), 0.05 * math.cos(a) * (1 if i % 2 == 0 else 0.5)) for i, a in enumerate(math.pi / 5 * k for k in range(10))], 0.03, 0.007, 2), shine, at=(0, 0, dome(0, 0) + 0.045), turn=(-90, 0, 0), tint=0.7)
