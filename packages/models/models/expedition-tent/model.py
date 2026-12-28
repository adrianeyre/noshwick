"""An orange dome tent on crossed poles, with its door rolled back, guy ropes and snow round its foot."""

import math

from harbour import rope
from kit import metal, paint, plain
from mathutils import Vector
from shop import HERE, put, spot
from snow import drift


def build(kit):
    wide, high = 1.45, 1.95
    orange, trim = plain("pumpkin", 0.62, 40.0, 0.001), plain("sunshine", 0.62, 40.0, 0.001)

    def at(a, t, lift=0.0):
        """A point on the dome: a round the middle, t from the ground to the top."""
        # Six panels, pulled in a little between the poles.
        fold = 1 - 0.055 * (1 - abs(math.cos(3 * a))) * math.cos(t * math.pi / 2)
        r = (wide * fold + lift) * math.cos(t * math.pi / 2) ** 0.82
        return Vector((r * math.cos(a), r * math.sin(a), (high + lift) * math.sin(t * math.pi / 2)))

    around, rows = kit.pick(72, 48, 24), kit.pick(18, 12, 6)
    for start, look in ((0, orange), (1, trim)):
        vertices, faces = [], []
        part = around // 6
        for panel in range(start, 6, 2):
            base = len(vertices)
            for j in range(rows + 1):
                for i in range(part + 1):
                    vertices.append(at((panel + i / part) * math.pi / 3, j / rows))
            for j in range(rows):
                for i in range(part):
                    a = base + j * (part + 1) + i
                    faces.append((a, a + 1, a + part + 2, a + part + 1))
        kit.add(kit.clean(kit.mesh(vertices, faces)), look, tint=0.5, grain=2)
    for k in range(3):
        a = k * math.pi / 3
        arc = [at(a, i / 9, 0.02) for i in range(10)] + [at(a + math.pi, i / 9, 0.02) for i in range(8, -1, -1)]
        kit.add(kit.tube(arc, [0.026, 0.026], 8, kit.pick(44, 28, 14)), paint("steel", 0.35), tint=0.5)
    kit.add(kit.rod(0.12, 0.06, 20, 0.02), paint("barn red", 0.4), at=(0, 0, high + 0.02), tint=0.5)
    # The door, at the front, opens on the dark inside.
    a0 = -math.pi / 2
    outline = [(0.36 * math.cos(b), 0.52 + 0.52 * math.sin(b)) for b in [math.pi * 2 * i / 28 for i in range(28)]]
    for scale, lift, look in ((1.13, 0.012, plain("barn red", 0.7)), (1.0, 0.026, plain("#4a3540", 0.95))):
        flat = [(x * scale, 0.56 + (z - 0.52) * scale) for x, z in outline]
        rings = [[(x * s, 0.56 + (z - 0.56) * s) for x, z in flat] for s in (1.0, 0.66, 0.33)]
        vertices, faces = [], []
        for ring in rings:
            for x, z in ring:
                t = math.asin(max(0.0, min(0.98, z / high))) * 2 / math.pi
                r = wide * math.cos(t * math.pi / 2) ** 0.82
                y = -math.sqrt(max(0.0, (r * 0.985) ** 2 - x * x)) - lift - 0.012
                vertices.append((x, y, z))
        n = len(flat)
        for r in range(2):
            faces += [(r * n + i, r * n + (i + 1) % n, (r + 1) * n + (i + 1) % n, (r + 1) * n + i) for i in range(n)]
        faces.append(tuple(2 * n + i for i in range(n)))
        kit.add(kit.mesh(vertices, faces), look, tint=0.4)
    kit.add(kit.tube([(-0.4, -1.4, 0.3), (-0.46, -1.32, 0.62), (-0.42, -1.18, 0.98)], [0.07, 0.085, 0.06], 14, 10), trim, tint=0.6)
    for i in range(6):
        a = math.radians(30 + 60 * i)
        peg = Vector((1.78 * math.cos(a), 1.78 * math.sin(a), 0.04))
        if abs(peg.x) < 0.2 and peg.y < 0:
            continue
        rope(kit, [at(a, 0.42), (at(a, 0.42) + peg) / 2, peg], 0.014, along=6, around=6)
        kit.add(kit.tube([peg + Vector((0, 0, -0.03)), peg + Vector((0.05 * math.cos(a), 0.05 * math.sin(a), 0.14))], [0.028, 0.022], 8, 1), metal("steel", 0.4), tint=0.5)
    lumps = []
    for i in range(22):
        a = 2 * math.pi * i / 22
        if abs(a - 1.5 * math.pi) > 0.3:
            size = 0.44 + 0.09 * math.sin(i * 2.3)
            lumps.append(((1.44 * math.cos(a), 1.44 * math.sin(a), 0.02), (size, size, size * 0.62)))
    drift(kit, HERE, lumps, (2600, 900, 260), 0.036, smooth=12)
