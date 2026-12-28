"""A bright little motorboat with a windscreen, two seats and an outboard motor."""

import math

from city import glass
from harbour import Hull, decking, shift
from kit import metal, paint, plain
from mathutils import Matrix


def build(kit):
    hull = Hull(kit, 3.72, 1.86, 1.02, nose=0.68, blunt=0.6, taper=0.12, belly=0.55, rake=0.17, lift=0.26, back=0.05)
    red, cream = paint("#e2472f", 0.25), paint("#fdf6e8", 0.25)
    hull.skin([(0.3, paint("#2f4f7f", 0.35)), (0.72, cream), (0.8, paint("sunshine", 0.3)), (1.0, red)], 12)
    hull.rim(metal("steel", 0.3, 0.7), 0.035, 0.93, -0.0, 0.6)
    deck = hull.base
    # The well for the seats starts behind a covered bow.
    front, back, half, foot = -0.42, 1.52, 0.66, 0.36
    # The deck: strips between the rail and the edge of the well.
    shares = hull.shares(kit.steps(26, 7))
    vertices, faces = [], []
    for s in shares:
        p = hull.point(1, s, 1.0)
        inner = 0.0 if p.y < front else half
        ease = min(1.0, max(0.0, (p.y - front) / 0.25))
        inner = half * math.sqrt(max(0.0, 1 - (1 - ease) ** 2)) if p.y >= front else 0.0
        rise = 0.05 * (1 - (inner / max(p.x, 1e-3)) ** 2) if p.x > 0.01 else 0.0
        vertices.append((p.x, p.y, p.z, inner, rise))
    points = []
    for x, y, z, inner, rise in vertices:
        inner = min(inner, x * 0.96)
        for side in (-1, 1):
            points += [(side * x, y, z), (side * (x + inner) / 2, y, z + rise), (side * inner, y, z + rise * 1.3)]
    for i in range(len(vertices) - 1):
        for side in (0, 3):
            for k in (0, 1):
                a = i * 6 + side + k
                faces.append((a, a + 1, a + 7, a + 6))
    data = kit.clean(kit.mesh(points, faces))
    if sum(p.normal.z * p.area for p in data.polygons) < 0:
        data.flip_normals()
    kit.add(data, cream, tint=0.6, grain=1)
    # Everything inside the well.
    kit.add(kit.box((half * 2 - 0.06, back - front + 0.1, 0.05), 0.01, 1), decking("#d9a868", 0.16, 0), at=(0, (front + back) / 2 + 0.08, foot), tint=0.5, grain=1)
    for side in (-1, 1):
        kit.add(kit.box((0.05, back - front + 0.3, deck - foot + 0.04), 0.012, 1), cream, at=(side * (half + 0.012), (front + back) / 2 + 0.1, (deck + foot) / 2), tint=0.45)
    kit.add(kit.box((half * 2, 0.06, deck - foot + 0.06), 0.012, 1), cream, at=(0, front + 0.12, (deck + foot) / 2), tint=0.45)
    kit.add(kit.box((half * 2 + 0.1, 0.34, 0.1), 0.03, 2), cream, at=(0, 1.66, deck + 0.005), tint=0.55)
    kit.add(kit.box((half * 2, 0.06, deck - foot), 0.012, 1), cream, at=(0, 1.52, (deck + foot) / 2), tint=0.45)
    # The dashboard and its wheel.
    kit.add(kit.box((half * 1.9, 0.26, 0.2), 0.05, 3), red, at=(0, front + 0.2, deck + 0.02), tint=0.5)
    wheel = Matrix.Translation((0.3, front + 0.42, deck + 0.05)) @ Matrix.Rotation(math.radians(62), 4, "X")
    kit.add(kit.ring(0.15, 0.022, 28, 9), plain("charcoal", 0.5), matrix=wheel, tint=0.5)
    for i in range(3):
        kit.add(kit.box((0.15, 0.03, 0.014), 0.005, 1), metal("steel", 0.3, 0.7), matrix=wheel @ Matrix.Rotation(2 * math.pi * i / 3 + 0.5, 4, "Z") @ Matrix.Translation((0.075, 0, 0)), tint=0.6)
    # Seats: two in front and a bench behind.
    seat = plain("#5fb3c9", 0.6)
    for x in (-0.32, 0.32):
        kit.add(kit.box((0.5, 0.46, 0.2), 0.07, 4), seat, at=(x, 0.42, foot + 0.22), tint=0.55)
        kit.add(kit.box((0.5, 0.15, 0.56), 0.07, 4), seat, at=(x, 0.68, foot + 0.46), turn=(-10, 0, 0), tint=0.6)
        kit.add(kit.rod(0.1, 0.16, 18, 0.01), metal("steel", 0.35, 0.7), at=(x, 0.42, foot + 0.08), tint=0.5)
    kit.add(kit.box((1.22, 0.4, 0.26), 0.07, 4), seat, at=(0, 1.27, foot + 0.15), tint=0.5)
    # A curved windscreen in a steel frame.
    count = kit.steps(20, 8)
    lower = [(0.74 * math.sin(a), front + 0.32 - 0.5 * math.cos(a), deck + 0.03) for a in [math.radians(-78 + 156 * i / count) for i in range(count + 1)]]
    upper = [(x * 0.9, y_ + 0.2, z + 0.42) for x, y_, z in lower]
    pane = []
    for out in (0.0, 0.03):
        pane += [(x * (1 - out), y_ + out, z) for x, y_, z in [*lower, *upper]]
    row = count + 1
    faces = []
    for i in range(count):
        faces += [(i, i + 1, row + i + 1, row + i), (2 * row + i + 1, 2 * row + i, 3 * row + i, 3 * row + i + 1), (row + i, row + i + 1, 3 * row + i + 1, 3 * row + i)]
    faces += [(0, row, 3 * row, 2 * row), (count, 2 * row + count, 3 * row + count, row + count)]
    kit.add(kit.mesh(pane, faces), glass("#7cc0d8", "#d5eff4"), tint=0.7)
    chrome = metal("steel", 0.25, 0.7)
    kit.add(kit.tube([lower[0], *upper, lower[-1]], [0.024, 0.024], 10, kit.pick(36, 30, 40)), chrome, tint=0.6)
    kit.add(kit.tube(lower, [0.026, 0.026], 10, kit.pick(30, 24, 32)), chrome, tint=0.5)
    # The outboard motor.
    kit.add(kit.box((0.36, 0.42, 0.42), 0.12, 5), paint("#2f4f7f", 0.25), at=(0, 1.86, deck + 0.42), tint=0.5)
    kit.add(kit.box((0.37, 0.43, 0.06), 0.028, 2), paint("sunshine", 0.3), at=(0, 1.86, deck + 0.32), tint=0.6)
    kit.add(kit.box((0.2, 0.24, 0.9), 0.06, 3), plain("charcoal", 0.5), at=(0, 1.9, deck - 0.2), tint=0.5)
    kit.add(kit.box((0.3, 0.2, 0.2), 0.03, 2), metal("steel", 0.35, 0.7), at=(0, 1.74, deck + 0.1), tint=0.5)
    # A cleat and a lamp at the bow.
    kit.add(kit.box((0.2, 0.05, 0.035), 0.014, 2), chrome, at=(0, -1.36, hull.rail(0.13) + 0.1), tint=0.6)
    kit.add(kit.rod(0.03, 0.1, 12, 0.006), chrome, at=(0, -1.36, hull.rail(0.13) + 0.06), tint=0.6)
    shift(kit, y=-0.09)
