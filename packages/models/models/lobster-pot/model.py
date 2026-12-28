"""A round-topped lobster pot of oak slats and green net, with an orange float tied on."""

import math

from harbour import float_ball, rope, torus
from kit import plain, wood
from mathutils import Matrix
from shop import spot, stick


def build(kit):
    long, half, low = 1.16, 0.38, 0.09
    oak, dark = wood("oak"), wood("dark oak")
    # The floor: two bearers under slats.
    for x in (-0.42, 0.42):
        kit.add(kit.box((0.09, half * 2 + 0.04, 0.05), 0.014, 2), dark, at=(x, 0, 0.026), tint=0.5)
    for i in range(6):
        kit.add(kit.box((long, 0.095, 0.035), 0.01, 2, bend=0.003), oak, at=(0, -0.325 + 0.13 * i, 0.066), tint=0.3 + 0.1 * (i % 4))
    arc = lambda r, a: (r * math.cos(a), low + 0.62 * r / half * math.sin(a))
    count = kit.steps(22, 7)
    net = plain("#4f9a78", 0.75)
    # Three bent hoops, and slats over them.
    for x in (-0.52, 0, 0.52):
        kit.add(kit.tube([(x, *arc(half, math.pi * i / 10)) for i in range(11)], [0.032, 0.032], 12, count), dark, tint=0.6)
    for i in range(7):
        a = math.pi * (0.07 + 0.86 * i / 6)
        y, z = arc(half + 0.035, a)
        lean = math.degrees(math.atan2(0.62 / half * math.sin(a) * half, math.cos(a) * half)) - 90
        kit.add(kit.box((long, 0.085, 0.03), 0.009, 2, bend=0.003), oak, matrix=spot((0, y, z), (lean, 0, 0)), tint=0.3 + 0.12 * (i % 5))
    # Green net between the slats and over the ends.
    thread = kit.pick(0.0095, 0.012, 0.015)
    rows = kit.pick(7, 8, 2)
    skin = lambda x, a: (x, *arc(half - 0.012, a))
    for i in range(rows):
        for way in (-1, 1):
            x = [-0.5 + 1.0 * (i + s) / rows for s in (0, 1)][:: way]
            n = kit.pick(8, 7, 3)
            for k in range(n):
                kit.add(stick(kit, skin(x[k % 2], math.pi * k / n), skin(x[(k + 1) % 2], math.pi * (k + 1) / n), thread), net, tint=0.5, density=0.5)
    for side in (-1, 1):
        x = side * 0.52
        torus(kit, Matrix.Translation((x - side * 0.02, 0, low + 0.27)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), 0.13, 0.026, plain("cream", 0.7), 24, 8, tint=0.6)
        spokes = kit.pick(10, 12, 4)
        for i in range(spokes):
            a = 2 * math.pi * i / spokes
            near = (x - side * 0.02, 0.13 * math.cos(a), low + 0.27 + 0.13 * math.sin(a))
            if math.sin(a) >= -0.02:
                y, z = arc(half - 0.02, math.atan2(max(0.0, math.sin(a)), math.cos(a)))
            else:
                y, z = half * math.cos(a), low
            kit.add(stick(kit, near, (x, y, z), thread), net, tint=0.5, density=0.5)
        for ring in (0.45, 0.75) if kit.detail != "low" else ():
            points = []
            for i in range(spokes):
                a = 2 * math.pi * i / spokes
                inner = (0.13 * math.cos(a), low + 0.27 + 0.13 * math.sin(a))
                outer = arc(half - 0.02, math.atan2(max(0.0, math.sin(a)), math.cos(a))) if math.sin(a) >= -0.02 else (half * math.cos(a), low)
                points.append((x - side * 0.01, inner[0] + (outer[0] - inner[0]) * ring, inner[1] + (outer[1] - inner[1]) * ring))
            for a, b in zip(points, points[1:] + points[:1]):
                kit.add(stick(kit, a, b, thread), net, tint=0.5, density=0.5)
    # A float on a short rope, over the top.
    rope(kit, [(-0.3, -0.12, 0.735), (-0.12, -0.1, 0.765), (0.08, -0.06, 0.765), (0.24, -0.1, 0.74)], 0.022, along=14, around=8)
    float_ball(kit, spot((0.36, -0.13, 0.69), (20, 30, 0)), 0.2, "pumpkin")
