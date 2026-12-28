"""A large advertisement on two posts: a giant ice cream against a bright sky, with lamps above it."""

import math

from city import dome, stone
from kit import metal, paint, plain, wood


def build(kit):
    green, steel = paint("deep leaf", 0.4, edges=0.6), metal("steel", 0.32)
    for x in (-1.35, 1.35):
        kit.add(kit.box((0.62, 1.1, 0.2), 0.04, 3), stone("#cfc3ae"), at=(x, 0.0, 0.1), tint=0.5)
        kit.add(kit.box((0.2, 0.2, 3.1), 0.03, 3), green, at=(x, 0.16, 1.7), tint=0.5)
        kit.add(kit.box((0.36, 0.36, 0.08), 0.02, 2), green, at=(x, 0.16, 0.24), tint=0.4)
        kit.add(kit.tube([(x, 0.46, 0.2), (x, 0.24, 1.7)], [0.05, 0.05], segments=12, along=2), steel)
    for z in (1.5, 3.1):
        kit.add(kit.box((3.7, 0.1, 0.12), 0.02, 2), green, at=(0, 0.1, z), tint=0.6)

    # The frame and its board, 4.1 m wide.
    middle = 2.24
    kit.add(kit.box((4.0, 0.12, 2.36), 0.02, 2), wood("dark oak"), at=(0, 0.0, middle), tint=0.4)
    for z in (-1, 1):
        kit.add(kit.box((4.12, 0.24, 0.17), 0.045, 3), paint("sunshine", 0.35), at=(0, -0.04, middle + z * 1.17), tint=0.6)
    for x in (-1, 1):
        kit.add(kit.box((0.17, 0.236, 2.4), 0.045, 3), paint("sunshine", 0.35), at=(x * 1.985, -0.04, middle), tint=0.6)
    front = -0.075
    kit.add(kit.box((3.84, 0.04, 2.2), 0.008, 1), paint("sky", 0.4), at=(0, front, middle), tint=0.6)
    # Rays behind the ice cream, inside the board's edges.
    centre = (0.62, middle - 0.1)
    edges = []
    count = 14
    for i in range(count):
        ends = []
        for half in (-0.5, 0.5):
            a = 2 * math.pi * (i + 0.5 + half * 0.5) / count
            c, s = math.cos(a), math.sin(a)
            reach = min(*[((1.9 * math.copysign(1, c) - centre[0]) / c) if abs(c) > 1e-6 else 99, ((middle + 1.085 * math.copysign(1, s) - centre[1]) / s) if abs(s) > 1e-6 else 99])
            ends.append((centre[0] + c * reach, centre[1] + s * reach))
        edges.append(ends)
    for a, b in edges:
        kit.add(kit.plate([centre, a, b], 0.012, 0.002, 1), paint("#86c3ee", 0.4), at=(0, front - 0.024, 0), tint=0.7, density=0.6)

    # The ice cream: a cone, three scoops, sauce, a cherry.
    at = lambda x, z: (centre[0] + x, front - 0.03, centre[1] + z)
    cone = [(-0.36, -0.08), (0.36, -0.08), (0.05, -0.92), (0.0, -0.95), (-0.05, -0.92)]
    kit.add(kit.plate(cone, 0.16, 0.05, 3), plain("#dc9a4c", 0.6), at=at(0, 0), tint=0.6)
    if kit.detail != "low":
        for i in range(-2, 3):
            for way in (-1, 1):
                low, high = 0.86 - 0.17 * abs(i), 0.0
                x = i * 0.13
                long = 0.62 - 0.12 * abs(i)
                kit.add(kit.box((0.022, 0.022, long), 0.007, 1), plain("#b87431", 0.6), at=(centre[0] + x * 0.66, front - 0.108, centre[1] - 0.12 - long / 2), turn=(0, way * 20, 0), tint=0.5, density=0.7)
    for x, z, size, colour in ((-0.24, 0.12, 0.62, "blossom"), (0.24, 0.12, 0.62, "#8b5a3c"), (0.0, 0.46, 0.66, "cream")):
        kit.add(kit.ball((size, 0.34, size * 0.94), 40), plain(colour, 0.5, 12.0, 0.006), at=(centre[0] + x, front - 0.05, centre[1] + z), tint=0.6)
    kit.add(kit.blob([((x, 0, z), (w, 0.22, h)) for x, z, w, h in ((-0.2, -0.02, 0.22, 0.3), (-0.08, 0.04, 0.26, 0.26), (0.06, -0.02, 0.24, 0.4), (0.19, 0.02, 0.2, 0.24), (0.0, 0.11, 0.44, 0.2))], 0.02, 6, kit.pick(900, 350, 100)), paint("barn red", 0.18), at=(centre[0], front - 0.17, centre[1] + 0.62), tint=0.6)
    kit.add(kit.ball((0.19, 0.19, 0.18), 24), paint("barn red", 0.14), at=(centre[0], front - 0.12, centre[1] + 0.86), tint=0.7)
    kit.add(kit.tube([(centre[0], front - 0.12, centre[1] + 0.93), (centre[0] + 0.08, front - 0.12, centre[1] + 1.02)], [0.014, 0.012], segments=8, along=3), plain("deep leaf", 0.5))

    # A happy sun and a plate with a price made of dots, so that it needs no words.
    for i in range(12):
        a = 2 * math.pi * i / 12
        kit.add(kit.plate([(-0.07, 0.4), (0.07, 0.4), (0, 0.54)], 0.03, 0.01, 1), paint("sunshine", 0.35), at=(-1.08, front - 0.03, middle + 0.4), turn=(0, math.degrees(a), 0), tint=0.6)
    kit.add(kit.lathe([(0.36, -0.03), *dome(0.36, 0.0, 0.0, 0.09, kit.pick(6, 4, 2))], 48), paint("sunshine", 0.35), at=(-1.08, front - 0.03, middle + 0.4), turn=(90, 0, 0), tint=0.7)
    for x in (-0.11, 0.11):
        kit.add(kit.ball((0.06, 0.05, 0.09), 14), plain("charcoal", 0.4), at=(-1.08 + x, front - 0.12, middle + 0.46))
    kit.add(kit.tube([(-1.23, front - 0.1, middle + 0.34), (-1.16, front - 0.115, middle + 0.27), (-1.08, front - 0.12, middle + 0.245), (-1.0, front - 0.115, middle + 0.27), (-0.93, front - 0.1, middle + 0.34)], [0.018, 0.018], segments=8, along=14), plain("charcoal", 0.4))
    # Hills along the bottom of the picture.
    steps = kit.steps(30, 10)
    for start, high, deep, colour in ((0.6, 0.3, 0.034, "leaf"), (2.9, 0.17, 0.05, "deep leaf")):
        # Built from columns, because one large face with a wavy edge shades badly.
        vertices, faces = [], []
        for i in range(steps + 1):
            x, top = -1.89 + 3.78 * i / steps, high + high * 0.4 * math.sin(start + 7.5 * i / steps)
            vertices += [(x, 0, 0), (x, 0, top), (x, 0.02, top)]
        for i in range(steps):
            n = i * 3
            faces += [(n, n + 3, n + 4, n + 1), (n + 1, n + 4, n + 5, n + 2)]
        data = kit.mesh(vertices, faces, smooth=False)
        if data.polygons[0].normal.y > 0:
            data.flip_normals()
        kit.add(data, paint(colour, 0.4), at=(0, front - deep - 0.01, middle - 1.09), tint=0.6)

    # Lamps on arms over the top.
    for x in (-1.25, 0, 1.25):
        kit.add(kit.tube([(x, 0.0, 3.42), (x, -0.08, 3.6), (x, -0.36, 3.64), (x, -0.5, 3.56)], [0.022, 0.022], segments=10, along=12), plain("charcoal", 0.5))
        kit.add(kit.lathe([(0.035, 0.12), (0.06, 0.1), (0.15, -0.03), (0.16, -0.05), (0.14, -0.045), (0.05, 0.07)], 28, sharp=50), paint("deep leaf", 0.35), at=(x, -0.52, 3.52), turn=(-28, 0, 0), tint=0.6)
        kit.add(kit.ball((0.17, 0.17, 0.12), 16), paint("#fff3c4", 0.1, edges=0), at=(x, -0.51, 3.5), tint=0.9)
