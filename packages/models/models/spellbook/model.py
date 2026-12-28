"""An open book of kind spells, with a ribbon, gold corners and a moon and stars on its pages."""

import math

from bedroom import star
from haunted import PLUM, brass
from kit import plain
from mathutils import Matrix, Vector
from shop import HERE, put, spot


def build(kit):
    cover, paper = plain(PLUM, 0.6, 24.0, 0.003), plain("#f7ecd0", 0.85, 50.0, 0.001)
    ink = plain("#3d6f86", 0.7)
    for s in (-1, 1):
        b = spot((s * 0.02, 0, 0.12), (0, -s * 11, 0))
        put(kit, b, kit.box((0.56, 0.84, 0.05), 0.02, kit.pick(2, 1, 1)), cover, (s * 0.29, 0, 0), tint=0.5)
        # The pages swell towards the spine.
        across, wide, vertices, faces = kit.pick(12, 7, 4), 0.52, [], []
        for i in range(across + 1):
            t = i / across
            z = 0.03 + 0.15 * math.sin(math.pi * min(1, 0.12 + t) ** 0.7) ** 0.8 * (1 - 0.55 * t) + 0.02
            for y, low in ((-0.38, True), (-0.38, False), (0.38, False), (0.38, True)):
                vertices.append((s * wide * t, y, 0.02 if low else z))
        for i in range(across):
            for k in range(4):
                quad = (i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k)
                faces.append(quad if s < 0 else quad[::-1])
        faces += [(3, 2, 1, 0) if s < 0 else (0, 1, 2, 3), tuple(across * 4 + k for k in ((0, 1, 2, 3) if s < 0 else (3, 2, 1, 0)))]
        page = kit.mesh(vertices, faces)
        page.set_sharp_from_angle(angle=math.radians(50))
        put(kit, b, page, paper, tint=0.6)
        for y in (-0.38, 0.38):
            put(kit, b, kit.box((0.12, 0.12, 0.062), 0.02, kit.pick(2, 1, 1)), brass(), (s * 0.52, y, 0), tint=0.6)
        heights = [(v[0] * s, v[2]) for v in vertices[1::4]]

        def on_page(shape, x, y):
            """Moves a flat shape, which faces up, onto the page, and follows how it swells."""
            for vertex in shape.vertices:
                away = s * (vertex.co.x + x)
                (x0, z0), (x1, z1) = next(pair for pair in zip(heights, heights[1:]) if away <= pair[1][0] + 1e-6)
                vertex.co += Vector((x, y, z0 + (z1 - z0) * (away - x0) / (x1 - x0)))
            shape.update()
            return shape

        def flat(outline):
            shape = kit.plate(outline, 0.02, 0.004, 1)
            shape.transform(Matrix.Rotation(math.radians(-90), 4, "X"))
            return shape

        if s < 0:
            moon = [(0.13 * math.cos(a), 0.13 * math.sin(a)) for a in [math.radians(60 + 240 * i / 12) for i in range(13)]] + [(0.05 + 0.105 * math.cos(a), 0.105 * math.sin(a)) for a in [math.radians(285 - 210 * i / 9) for i in range(10)]]
            put(kit, b, on_page(flat(moon), -0.27, 0.1), plain("#e6a83a", 0.6), tint=0.6)
        else:
            for x, y, r in ((-0.04, 0.18, 0.09), (0.1, 0.02, 0.06), (-0.08, -0.02, 0.05)):
                put(kit, b, on_page(flat(star(r)), 0.27 + x, y), plain("#e6a83a", 0.6), tint=0.6)
        for i in range(4):
            half, parts = 0.16 - 0.035 * (i % 2), kit.pick(8, 6, 5)
            row = [(-half + 2 * half * k / parts, y) for k in range(parts + 1) for y in (-0.0125, 0.0125)]
            points = [(x, y, z) for z in (-0.008, kit.pick(0.007, 0.009, 0.014)) for x, y in row]
            below, sides = len(row), []
            for k in range(parts):
                a = 2 * k
                sides += [(below + a, below + a + 2, below + a + 3, below + a + 1), (a, a + 2, below + a + 2, below + a), (a + 1, below + a + 1, below + a + 3, a + 3)]
            sides += [(0, below, below + 1, 1), (below - 2, below - 1, 2 * below - 1, 2 * below - 2)]
            put(kit, b, on_page(kit.mesh(points, sides, smooth=False), s * 0.27, -0.12 - 0.065 * i), ink, tint=0.5)
    put(kit, HERE, kit.tube([(0.02, 0.36, 0.3), (0.03, -0.2, 0.315), (0.05, -0.42, 0.24), (0.07, -0.47, 0.06)], [0.028, 0.028], kit.pick(8, 6, 4), kit.pick(16, 10, 5)), plain("#e2574c", 0.6), tint=0.6)
    put(kit, spot((0, 0, 0.08), (90, 0, 0)), kit.rod(0.055, 0.84, kit.pick(16, 10, 6), 0.01), cover, tint=0.4)
