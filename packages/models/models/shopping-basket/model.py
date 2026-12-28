"""A red shopping basket with a loaf, a carton, a tin and fruit in it."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from shop import HERE, carton, fruit, globe, packet, put, spot, stock, tin


def loop(kit, half_x, half_y, z, corner):
    """Points round a rectangle with rounded corners."""
    count = kit.steps(4, 2)
    points = []
    for x, y, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(count + 1):
            a = math.radians(start + 90 * i / count)
            points.append((x * (half_x - corner) + corner * math.cos(a), y * (half_y - corner) + corner * math.sin(a), z))
    return points


def hoop(kit, half_x, half_y, z, corner, thick, tall):
    """A flat band that runs all the way round the basket."""
    outer, inner = loop(kit, half_x, half_y, z, corner), loop(kit, half_x - thick, half_y - thick, z, max(0.01, corner - thick))
    n = len(outer)
    vertices = [(x, y, z + dz) for dz in (-tall / 2, tall / 2) for ring in (outer, inner) for x, y, _ in ring]
    faces = []
    for i in range(n):
        j = (i + 1) % n
        faces += [(i, j, 2 * n + j, 2 * n + i), (n + j, n + i, 3 * n + i, 3 * n + j), (2 * n + i, 2 * n + j, 3 * n + j, 3 * n + i), (j, i, n + i, n + j)]
    return kit.soften(kit.mesh(vertices, faces, smooth=False), min(thick, tall) * 0.3, 1, 40)


def build(kit):
    red, dark = paint("barn red", 0.36, edges=0.4), plain("charcoal", 0.5)
    size = lambda z: (0.385 + 0.075 * z / 0.46, 0.24 + 0.075 * z / 0.46)
    kit.add(kit.box((0.74, 0.45, 0.03), 0.012, 2), red, at=(0, 0, 0.03), tint=0.45)
    bands = [(0.035, 0.022, 0.07), (0.47, 0.034, 0.07), (0.265, 0.014, 0.035), (0.16, 0.014, 0.035), (0.37, 0.014, 0.035)]
    for z, thick, tall in bands[: kit.pick(5, 5, 3)]:
        x, y = size(z)
        kit.add(hoop(kit, x + 0.004, y + 0.004, z, 0.07, thick, tall), red, tint=0.55)
    # Upright ribs, which lean out with the sides.
    long, lean = math.hypot(0.42, 0.069), math.atan2(0.075, 0.46)
    ribs = kit.pick(8, 6, 3)
    for i in range(ribs):
        x = (i / (ribs - 1) - 0.5) * 0.66
        for side in (-1, 1):
            kit.add(kit.box((0.026, 0.012, long), 0.004, 1), red, matrix=Matrix.Translation((x * 1.09, side * 0.277, 0.25)) @ Matrix.Rotation(-side * lean, 4, "X"), tint=0.6, density=0.7)
    for i in range(kit.pick(5, 4, 3)):
        y = (i / (kit.pick(5, 4, 3) - 1) - 0.5) * 0.38
        for side in (-1, 1):
            kit.add(kit.box((0.012, 0.026, long), 0.004, 1), red, matrix=Matrix.Translation((side * 0.422, y * 1.09, 0.25)) @ Matrix.Rotation(side * lean, 4, "Y"), tint=0.6, density=0.7)
    # Wire handles, folded out over the long sides, each with a dark grip.
    for side in (-1, 1):
        points = [(-0.36, side * 0.05, 0.48), (-0.34, side * 0.17, 0.55), (-0.26, side * 0.22, 0.585), (0.26, side * 0.22, 0.585), (0.34, side * 0.17, 0.55), (0.36, side * 0.05, 0.48)]
        kit.add(kit.tube(points, [0.011, 0.011], segments=8, along=kit.pick(18, 18, 5)), metal("steel", 0.3), tint=0.6)
        kit.add(kit.tube([(-0.14, side * 0.22, 0.587), (0.14, side * 0.22, 0.587)], [0.027, 0.027], segments=14, along=4), dark, tint=0.6)
        for x in (-0.36, 0.36):
            kit.add(kit.box((0.05, 0.06, 0.05), 0.014, 2), dark, at=(x, side * 0.05, 0.485), tint=0.5)

    kit.add(kit.box((0.7, 0.42, 0.2), 0.03, 1), plain("#6b3428", 0.8), at=(0, 0, 0.13), density=0.2)
    stock(kit, lambda b: carton(kit, b, 0.19, 0.4, detailed=False), [spot((-0.24, 0.06, 0.15), (0, 4, 12))])
    stock(kit, lambda b: packet(kit, b, (0.24, 0.13, 0.33), "sunshine", "barn red", "disc", 0.008, False), [spot((0.02, 0.1, 0.17), (-6, 3, -8))])
    stock(kit, lambda b: tin(kit, b, 0.1, 0.24, "deep leaf", "sunshine", "leaf", fine=18, detailed=False), [spot((0.25, 0.08, 0.2), (0, 0, 20)), spot((-0.05, -0.1, 0.2), (0, 0, -15))])
    for colour, blush, places in (("#cf2a20", "#f0843c", ((0.14, -0.1, 0.29), (0.27, -0.12, 0.27))), ("pumpkin", "sunshine", ((-0.2, -0.11, 0.27), (-0.31, -0.08, 0.28)))):
        stock(kit, lambda b, c=colour, d=blush: put(kit, b, globe(kit, (0.14, 0.14, 0.135), 16), fruit(c, d), tint=0.6), [spot(p) for p in places])
