"""A radar that turns slowly on a round tower, watching for aeroplanes."""

import math

from airport import beacon
from kit import metal, paint, plain
from school import bar
from shop import put, spot


def build(kit):
    cream, red, dark, chrome, blue = paint("cream", 0.4, edges=0.45), paint("barn red", 0.35, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.3, 0.9), paint("sky", 0.3)
    # Every side of the tower is the same, so that it seems to stand still while the dish turns.
    put(kit, spot(), kit.lathe([(0.0, 0.26), (1.45, 0.26), (1.55, 0.18), (1.6, 0.0), (0.0, 0.0)], 72, sharp=50), paint("#d8cdbb", 0.7, edges=0.4), tint=0.5)
    put(kit, spot(), kit.lathe([(1.05, 0.24), (1.0, 0.8), (0.86, 1.62)], 72), cream, tint=0.6)
    for low, high, a, b in ((0.52, 0.8, 1.036, 1.008), (1.12, 1.4, 0.955, 0.905)):
        put(kit, spot(), kit.lathe([(a - 0.02, low), (a, low), (b, high), (b - 0.02, high)], 72, sharp=50), red, tint=0.55)
    put(kit, spot((0, 0, 1.68)), kit.rod(1.08, 0.14, 72, 0.04), dark, tint=0.5)
    put(kit, spot((0, 0, 1.98)), kit.ring(1.02, 0.03, 72, 8), chrome, tint=0.6)
    for i in range(12):
        angle = math.pi * i / 6
        bar(kit, [(1.02 * math.cos(angle), 1.02 * math.sin(angle), 1.72), (1.02 * math.cos(angle), 1.02 * math.sin(angle), 1.98)], 0.022, chrome, segments=10)
    put(kit, spot((0, 0, 1.94)), kit.rod(0.42, 0.42, 44, 0.05), blue, tint=0.5)
    put(kit, spot((0, 0, 2.2)), kit.rod(0.3, 0.14, 36, 0.03), dark, tint=0.5)
    # The dish: a curved net of bars, wider than it is tall, that faces forwards.
    def at(u, v, back=0.0):
        """u goes across from -1 to 1 and v goes up from -1 to 1."""
        return (1.86 * u, -0.62 * u * u - 0.24 * v * v + 0.42 + back, 3.28 + 0.92 * v * math.sqrt(max(0.0, 1 - 0.36 * u * u)))
    skin_rows, skin_columns = kit.pick(12, 8, 4), kit.pick(32, 18, 10)
    vertices = [at(-1 + 2 * c / skin_columns, -1 + 2 * r / skin_rows, lift) for lift in (0.0, 0.05) for r in range(skin_rows + 1) for c in range(skin_columns + 1)]
    wide, all_of = skin_columns + 1, (skin_columns + 1) * (skin_rows + 1)
    faces = []
    for r in range(skin_rows):
        for c in range(skin_columns):
            a = r * wide + c
            faces += [(a, a + 1, a + wide + 1, a + wide), (all_of + a, all_of + a + wide, all_of + a + wide + 1, all_of + a + 1)]
    rim = [c for c in range(wide)] + [r * wide + skin_columns for r in range(1, skin_rows + 1)] + [skin_rows * wide + c for c in range(skin_columns - 1, -1, -1)] + [r * wide for r in range(skin_rows - 1, 0, -1)]
    faces += [(a, all_of + a, all_of + b, b) for a, b in zip(rim, rim[1:] + rim[:1])]
    dish = kit.triangulated(kit.mesh(vertices, faces))
    dish.set_sharp_from_angle(angle=math.radians(50))
    put(kit, spot(), dish, cream, tint=0.6)
    fine = kit.pick(18, 10, 6)
    for v in (-1, 1):
        put(kit, spot(), kit.tube([at(-1 + 2 * i / 8, v, 0.025) for i in range(9)], [0.055, 0.055], segments=12, along=fine * 2), red, tint=0.55)
    for u in (-1, 1):
        put(kit, spot(), kit.tube([at(u, -1 + 2 * i / 4, 0.025) for i in range(5)], [0.055, 0.055], segments=12, along=fine), red, tint=0.55)
    for v in (-0.6, -0.2, 0.2, 0.6):
        put(kit, spot(), kit.tube([at(-1 + 2 * i / 8, v, -0.012) for i in range(9)], [0.018, 0.018], segments=8, along=fine * 2), blue, tint=0.5)
    for u in (-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75):
        put(kit, spot(), kit.tube([at(u, -1 + 2 * i / 4, 0.07) for i in range(5)], [0.03, 0.03], segments=8, along=fine), chrome, tint=0.5)
    # What holds the dish, and the horn that listens in front of it.
    for x in (-0.55, 0.55):
        bar(kit, [(x * 0.3, 0.1, 2.2), (x, 0.42, 2.62)], 0.06, dark)
        bar(kit, [(x, 0.42, 2.6), (x, 0.52, 3.5)], 0.05, dark)
    bar(kit, [(0, 0, 2.2), (0, -0.62, 2.35), (0, -1.02, 2.8)], 0.05, dark, 12)
    put(kit, spot((0, -1.0, 2.9), (-60, 0, 0)), kit.lathe([(0.0, 0.16), (0.1, 0.17), (0.17, 0.2), (0.12, -0.02), (0.06, -0.14), (0.0, -0.14)], 32, sharp=50), red, tint=0.6)
    beacon(kit, (0, 0.205, 4.22), 0.075)
