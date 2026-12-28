"""A red snowmobile with skis, a windscreen, a long seat and a rubber track."""

import math

from city import lamp
from kit import metal, paint, plain, rubber
from shop import HERE, put, spot


def build(kit):
    red, dark, steel = paint("barn red", 0.24), plain("charcoal", 0.6), metal("steel", 0.35)
    # The track: a belt with blocks, on wheels.
    top, low, half = 0.56, 0.02, 0.24
    loop = []
    for i in range(9):
        a = math.pi / 2 + math.pi * i / 8
        loop.append((1.22 - 0.27 * math.cos(a) * 1, low + 0.27 + 0.27 * math.sin(a)))
    back = [(1.16 + 0.27 * math.cos(b), 0.29 + 0.27 * math.sin(b)) for b in [math.pi / 2 - math.pi * i / 8 for i in range(9)]]
    front = [(-0.22 + 0.27 * math.cos(b), 0.31 + 0.27 * math.sin(b)) for b in [-math.pi / 2 - math.pi * i / 8 for i in range(9)]]
    path = back + front
    put(kit, spot((0, 0, 0), (0, 0, 90)), kit.plate(path, 0.46, 0.02, 2), rubber("#3a3640"), tint=0.3)
    if kit.detail != "low":
        n = 26
        length = [0.0]
        closed = path + [path[0]]
        for p, q in zip(closed, closed[1:]):
            length.append(length[-1] + math.dist(p, q))
        for i in range(n):
            want = length[-1] * i / n
            k = max(j for j in range(len(path)) if length[j] <= want)
            s = (want - length[k]) / (length[k + 1] - length[k])
            (y0, z0), (y1, z1) = closed[k], closed[k + 1]
            put(kit, spot((0, y0 + (y1 - y0) * s, z0 + (z1 - z0) * s), (math.degrees(math.atan2(z1 - z0, y1 - y0)), 0, 0)), kit.box((0.5, 0.05, 0.07), 0.012, 1), rubber("#4a4552"), tint=0.6, density=0.6)
    for x in (-1, 1):
        for y in (-0.22, 0.24, 0.7, 1.16):
            put(kit, spot((x * 0.235, y, 0.3), (0, 90, 0)), kit.rod(0.15, 0.05, 24, 0.015), paint("sunshine", 0.4), tint=0.5)
            put(kit, spot((x * 0.265, y, 0.3), (0, 90, 0)), kit.rod(0.06, 0.03, 16, 0.01), steel, tint=0.5)
        # Running boards.
        put(kit, HERE, kit.box((0.2, 1.5, 0.05), 0.02, 2), dark, (x * 0.4, 0.35, 0.42), tint=0.5)
        # Skis turn up at the front.
        ski = [(x * 0.48, -1.5, 0.3), (x * 0.48, -1.38, 0.1), (x * 0.48, -1.05, 0.03), (x * 0.48, -0.35, 0.03)]
        points = kit.curve(ski, kit.pick(18, 12, 7))
        for p, q in zip(points, points[1:]):
            tilt = math.degrees(math.atan2(q[2] - p[2], q[1] - p[1]))
            put(kit, spot(((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), (tilt, 0, 0)), kit.box((0.2, math.dist(p, q) + 0.02, 0.04), 0.012, 1), red, tint=0.5, density=0.8)
        kit.add(kit.tube([(x * 0.48, -0.8, 0.06), (x * 0.4, -0.78, 0.4), (x * 0.25, -0.7, 0.55)], [0.04, 0.036], 10, 4), steel, tint=0.5)
        put(kit, spot((x * 0.46, -0.8, 0.27), (0, x * -14, 0)), kit.rod(0.065, 0.24, 14, 0.02), paint("sunshine", 0.4), tint=0.5)
    # The body is one soft shell.
    shell = kit.blob([((0, -0.62, 0.66), (0.86, 0.98, 0.5)), ((0, -0.95, 0.56), (0.62, 0.6, 0.34)), ((0, -0.32, 0.78), (0.7, 0.74, 0.5)), ((0, 0.05, 0.64), (0.6, 0.8, 0.42)), ((0, 0.9, 0.62), (0.6, 0.86, 0.24)), ((0, 0.5, 0.62), (0.58, 0.8, 0.3))], 0.02, 10, kit.pick(5200, 1900, 420))
    for v in shell.vertices:
        v.co.z = max(0.42, v.co.z)
    kit.add(shell, red, tint=0.55)
    kit.add(kit.blob([((0, 0.18, 0.83), (0.42, 0.5, 0.26)), ((0, 0.6, 0.8), (0.44, 0.8, 0.22)), ((0, 1.05, 0.84), (0.42, 0.44, 0.26))], 0.018, 8, kit.pick(2000, 750, 170)), dark, tint=0.5)
    # Two cream stripes on the bonnet, a screen, lamps and bars.
    if kit.detail != "low":
        for x in (-0.13, 0.13):
            way = [(x, -1.3 + 0.12 * i) for i in range(8)]
            from mathutils import Vector
            from mathutils.bvhtree import BVHTree
            tree = BVHTree.FromPolygons([v.co for v in shell.vertices], [tuple(p.vertices) for p in shell.polygons])
            line = [tree.ray_cast(Vector((px, y, 5)), Vector((0, 0, -1)))[0] for px, y in way]
            line = [p + Vector((0, 0, -0.012)) for p in line if p]
            kit.add(kit.tube(line, [0.03, 0.03], 10, 20), paint("cream", 0.3), tint=0.6)
        for x in (-0.28, 0.28):
            for i in range(3):
                put(kit, spot((x * 1.36, -0.55 + 0.11 * i, 0.7), (0, 0, 0)), kit.box((0.06, 0.05, 0.16), 0.012, 1), dark, tint=0.3, density=0.6)
    rows, cols = kit.pick(8, 6, 3), kit.pick(16, 10, 6)
    vertices, faces = [], []
    for j in range(rows + 1):
        for i in range(cols + 1):
            a, t = math.pi * (0.12 + 0.76 * i / cols), j / rows
            r = 0.4 - 0.06 * t
            vertices.append((r * math.cos(a) * (1 - 0.18 * t), -0.32 - r * math.sin(a) * 0.95 + 0.26 * t, 0.9 + (0.44 + 0.07 * math.sin(a)) * t))
    faces = [(j * (cols + 1) + i, j * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i) for j in range(rows) for i in range(cols)]
    screen = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.02, "offset": 0}))
    kit.add(screen, paint("#9fd0dc", 0.08, edges=0.8), tint=0.7)
    for x in (-0.19, 0.19):
        lamp(kit, (x, -1.12, 0.735), 0.085, turn=(78, 0, 0))
    kit.add(kit.tube([(-0.36, 0.0, 1.13), (-0.16, -0.1, 1.12), (0.16, -0.1, 1.12), (0.36, 0.0, 1.13)], [0.02, 0.02], 10, 14), steel, tint=0.5)
    kit.add(kit.tube([(0, -0.24, 0.92), (0, -0.1, 1.12)], [0.035, 0.03], 10, 2), dark, tint=0.5)
    for x in (-1, 1):
        kit.add(kit.tube([(x * 0.27, -0.05, 1.13), (x * 0.4, 0.02, 1.13)], [0.034, 0.034], 12, 1), rubber(), tint=0.4)
    put(kit, HERE, kit.box((0.4, 0.05, 0.1), 0.02, 2), paint("#d8402f", 0.3), (0, 1.33, 0.67), tint=0.7)
    kit.add(kit.tube([(-0.22, 1.2, 0.7), (-0.2, 1.42, 0.78), (0.2, 1.42, 0.78), (0.22, 1.2, 0.7)], [0.022, 0.022], 10, 16), steel, tint=0.5)
