"""A basketball hoop on a padded post, with a net, a painted board and a ball waiting on its foot."""

import math

from mathutils import Matrix

from kit import material, metal, paint, plain, rubber
from school import bar


@material
def grip(n):
    """Pebbled orange rubber with dark seams, given by the part's mask."""
    at = n.attribute("local", vector=True)
    shade = n.mix(n.attribute("mask"), "pumpkin", "charcoal")
    return n.finish(shade, 0.7, height=n.noise(at, 70.0, 2.0), bump=0.002, creases=0.2)


def build(kit):
    blue, steel, cream, orange = paint("sky", 0.32), metal("steel", 0.3), paint("cream", 0.35), paint("pumpkin", 0.3)
    front, back = -1.0, 1.0
    # A heavy foot on small wheels.
    kit.add(kit.box((1.3, 0.95, 0.3), 0.09, 5), paint("charcoal", 0.5, edges=0.5), at=(0, 0.52, 0.2), tint=0.5)
    kit.add(kit.box((1.08, 0.74, 0.06), 0.025, 3), blue, at=(0, 0.52, 0.355), tint=0.5)
    for x in (-0.5, 0.5):
        kit.add(kit.rod(0.09, 0.08, 24, 0.02), rubber(), at=(x, 0.03, 0.09), turn=(0, 90, 0), tint=0.5, density=0.7)
    bar(kit, [(0, 0.6, 0.35), (0, 0.55, 2.2), (0, 0.42, 3.0), (0, 0.08, 3.4), (0, -0.16, 3.46)], 0.085, blue, along=30, segments=24)
    # A pad to bump into.
    kit.add(kit.lathe([(0.0, 0.0), (0.15, 0.0), (0.19, 0.05), (0.19, 1.25), (0.15, 1.3), (0.0, 1.3)], 32, sharp=60), plain("barn red", 0.6, 40.0), at=(0, 0.585, 0.42), turn=(1.6, 0, 0), tint=0.5)
    for z in (0.72, 1.1, 1.48):
        kit.add(kit.lathe([(0.185, -0.025), (0.198, -0.02), (0.198, 0.02), (0.185, 0.025)], 32, sharp=60), cream, at=(0, 0.585 - (z - 0.42) * 0.028, z), tint=0.6)
    for x in (-0.55, 0.55):
        bar(kit, [(x * 0.1, 0.5, 2.7), (x, -0.16, 3.12)], 0.032, steel)
    bar(kit, [(-0.6, -0.17, 3.12), (0.6, -0.17, 3.12)], 0.03, steel)
    # The board has a rounded top corner on each side.
    corner = kit.pick(8, 4, 2)
    outline = [(-1.08, 2.94), (1.08, 2.94)]
    outline += [(0.83 + 0.25 * math.cos(math.pi / 2 * i / corner), 4.14 + 0.25 * math.sin(math.pi / 2 * i / corner)) for i in range(corner + 1)]
    outline += [(-0.83 - 0.25 * math.sin(math.pi / 2 * i / corner), 4.14 + 0.25 * math.cos(math.pi / 2 * i / corner)) for i in range(corner + 1)]
    kit.add(kit.plate(outline, 0.085, 0.025, 3), orange, at=(0, -0.24, 0), tint=0.55)
    inner = [(x * 0.935, 3.66 + (z - 3.66) * 0.905) for x, z in outline]
    kit.add(kit.plate(inner, 0.1, 0.012, 2), cream, at=(0, -0.24, 0), tint=0.6)
    for x, z, wide, high in ((0, 3.72, 0.74, 0.07), (0, 3.2, 0.74, 0.07), (-0.335, 3.46, 0.07, 0.5), (0.335, 3.46, 0.07, 0.5)):
        kit.add(kit.box((wide, 0.02, high), 0.008, 1), orange, at=(x, -0.293 - (0.001 if high > 0.1 else 0), z), tint=0.6)
    # The hoop and its bracket.
    hoop = (0, -0.68, 3.17)
    kit.add(kit.box((0.3, 0.09, 0.17), 0.03, 3), orange, at=(0, -0.31, 3.15), tint=0.4)
    kit.add(kit.ring(0.31, 0.028, 60, 12), orange, at=hoop, tint=0.6)
    for x in (-0.1, 0.1):
        bar(kit, [(x, -0.3, 3.15), (x, -0.4, 3.165)], 0.024, orange)
    # The net: cords that cross on their way down to a narrower ring.
    count, rows = kit.pick(14, 10, 7), kit.pick(5, 4, 2)
    ring = lambda row: (0.3 - 0.115 * (row / rows) ** 0.8, hoop[2] - 0.02 - 0.5 * row / rows)
    for row in range(rows):
        (r, z), (s, w) = ring(row), ring(row + 1)
        for i in range(count):
            for lean in (-0.5, 0.5):
                a = 2 * math.pi * (i + 0.5 * (row % 2)) / count
                b = a + 2 * math.pi * lean / count
                bar(kit, [(r * math.cos(a), hoop[1] + r * math.sin(a), z), (s * math.cos(b), hoop[1] + s * math.sin(b), w)], kit.pick(0.011, 0.014, 0.018), plain("cream", 0.85), segments=6 if kit.detail == "high" else 5, tint=0.6, density=0.4)
    # The ball.
    ball = kit.ball((0.42,) * 3, 64)
    marks = []
    for vertex in ball.vertices:
        way = vertex.co.normalized()
        near = min(abs(way.x), abs(way.z), abs(way.y - 0.62 + way.x * way.x * 0.35), abs(way.y + 0.62 - way.x * way.x * 0.35))
        marks.append(max(0.0, min(1.0, 1.7 - near / 0.032)))
    kit.add(ball, grip(), at=(0.34, 0.36, 0.59), turn=(25, 40, 10), tint=0.6, mask=marks)
