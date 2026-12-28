"""Scenery: the control tower, with a room of glass on a tall striped stem."""

import math

from airport import plane_sign
from city import glass
from kit import metal, paint, plain
from school import bar
from shop import put, spot


def build(kit):
    cream, blue, red, dark, chrome = paint("cream", 0.5, edges=0.4), paint("sky", 0.35, edges=0.4), paint("barn red", 0.35, edges=0.4), plain("charcoal", 0.6), metal("steel", 0.3, 0.9)
    # The foot, with a door, and the stem.
    put(kit, spot(), kit.lathe([(0.0, 1.5), (1.86, 1.5), (2.02, 1.42), (2.08, 1.3), (2.08, 0.0), (0.0, 0.0)], 72, sharp=45), blue, tint=0.5)
    put(kit, spot((0, 0, 1.46)), kit.ring(2.04, 0.07, 72, 10), cream, tint=0.6)
    put(kit, spot((0, 0, 0.09)), kit.rod(2.2, 0.18, 72, 0.04), paint("#cfc6b6", 0.75), tint=0.5)
    put(kit, spot((0, -2.06, 0.72)), kit.box((0.86, 0.16, 1.12), 0.05, 3), cream, tint=0.6)
    put(kit, spot((0, -2.13, 0.68)), kit.box((0.66, 0.08, 0.98), 0.03, 3), glass(), tint=0.5)
    put(kit, spot((0, -2.17, 0.68)), kit.box((0.04, 0.05, 0.98), 0.012, 1), cream, tint=0.6)
    stem = [(1.34, 1.4), (1.18, 2.4), (1.06, 3.6), (1.02, 4.8), (1.1, 5.5), (1.34, 6.0)]
    put(kit, spot(), kit.lathe([(0.0, 1.4), *[(p.x, p.y) for p in kit.curve([(r, z, 0) for r, z in stem], kit.pick(24, 14, 8))], (0.0, 6.0)], 64), cream, tint=0.6)
    for z, r in ((2.35, 1.192), (4.75, 1.024)):
        put(kit, spot((0, 0, z)), kit.lathe([(r - 0.03, 0.18), (r + 0.025, 0.15), (r + 0.025, -0.15), (r - 0.03, -0.18)], 64, sharp=50), red, tint=0.5)
    for turn in (0, 90, 180, 270):
        side = spot((0, 0, 0), (0, 0, turn))
        for z, r in ((3.05, 1.115), (3.7, 1.06), (4.3, 1.03)):
            put(kit, side @ spot((0, -r, z)), kit.rod(0.19, 0.08, 36, 0.02), dark, turn=(90, 0, 0), tint=0.4)
            put(kit, side @ spot((0, -r - 0.02, z)), kit.rod(0.15, 0.08, 32, 0.02), glass(), turn=(90, 0, 0), tint=0.6)
    # The deck, its rail, and the room of glass, which leans outwards.
    put(kit, spot((0, 0, 6.08)), kit.lathe([(0.0, 0.16), (2.1, 0.16), (2.2, 0.08), (2.2, -0.04), (2.0, -0.14), (1.3, -0.22), (0.0, -0.22)], 72, sharp=45), blue, tint=0.5)
    count = 8
    corners = lambda r, z, half=0.0: [(r * math.cos(math.pi * 2 * (i + 0.5 + half) / count), r * math.sin(math.pi * 2 * (i + 0.5 + half) / count), z) for i in range(count)]
    low, high = corners(1.62, 6.24), corners(2.02, 7.75)
    faces = [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)] + [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))]
    put(kit, spot(), kit.triangulated(kit.mesh([*low, *high], faces, smooth=False)), glass("#3f6f8c"), tint=0.6)
    for a, b in zip(low, high):
        put(kit, spot(), kit.tube([a, b], [0.075, 0.075], segments=12, along=1), cream, tint=0.6)
    for r, z, look, thick in ((1.68, 6.36, cream, 0.12), (2.03, 7.72, cream, 0.09)):
        ring = corners(r, z)
        for a, b in zip(ring, ring[1:] + ring[:1]):
            put(kit, spot(), kit.tube([a, b], [thick, thick], segments=12, along=1), look, tint=0.55)
    rail = corners(2.12, 6.62)
    if kit.detail != "low":
        put(kit, spot((0, 0, 6.62)), kit.ring(2.12, 0.028, 72, 8), chrome, tint=0.6)
        for i in range(24):
            angle = math.pi * i / 12
            bar(kit, [(2.12 * math.cos(angle), 2.12 * math.sin(angle), 6.2), (2.12 * math.cos(angle), 2.12 * math.sin(angle), 6.62)], 0.018, chrome, segments=8)
    # The roof.
    put(kit, spot((0, 0, 7.86)), kit.lathe([(0.0, 0.62), (0.7, 0.56), (1.5, 0.34), (2.16, 0.1), (2.24, 0.0), (2.16, -0.1), (0.0, -0.1)], 72, sharp=45), red, tint=0.5)
    put(kit, spot((0, 0, 8.5)), kit.rod(0.42, 0.24, 40, 0.06), cream, tint=0.6)
    bar(kit, [(0, 0, 8.6), (0, 0, 9.3)], 0.035, chrome)
    put(kit, spot((0, 0, 9.32)), kit.ball((0.15, 0.15, 0.15), 20), paint("#e2402f", 0.12, edges=0), tint=0.8)
    for x, z in ((0.62, 8.95), (-0.66, 8.8)):
        bar(kit, [(x, 0.2, 8.3), (x, 0.2, z)], 0.022, chrome, segments=8)
    put(kit, spot((-0.66, 0.1, 8.86), (62, 0, 20)), kit.lathe([(0.0, 0.0), (0.16, 0.04), (0.26, 0.12), (0.24, 0.13), (0.0, 0.03)], 32), cream, tint=0.7)
    # The badge over the door.
    put(kit, spot((0, -1.42, 1.98), (-12, 0, 0)), kit.rod(0.42, 0.1, 48, 0.02), paint("sunshine", 0.35), turn=(90, 0, 0), tint=0.6)
    plane_sign(kit, spot((0, -1.48, 1.98), (-12, 0, 0)), 0.6, red, 0.04, 45)
