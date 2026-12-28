"""A sky blue portable toilet with a white roof, a vent pipe, and a door with a moon cut in it."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    blue, pale, dark = paint("sky", 0.42, edges=0.5), paint("#fbf6ea", 0.4, edges=0.3), plain("charcoal", 0.6)
    kit.add(kit.box((1.46, 1.46, 0.16), 0.04, 3), dark, at=(0, 0, 0.09), tint=0.5)
    for x in (-0.45, 0.45):
        kit.add(kit.box((0.3, 1.5, 0.1), 0.03, 2), dark, at=(x, 0, 0.05), tint=0.4)
    kit.add(kit.box((1.3, 1.3, 2.3), 0.05, 4), blue, at=(0, 0, 1.3), tint=0.45)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.17, 0.17, 2.36), 0.05, 4), blue, at=(x * 0.62, y * 0.62, 1.31), tint=0.62)
    # Ribbed sides and back, with slots for air.
    for turn in (90, 180, 270):
        base = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -0.655, 0))
        for i in range(kit.pick(4, 4, 2)):
            x = (i - 1.5) * 0.24 if kit.detail != "low" else (i - 0.5) * 0.48
            put(kit, base, kit.box((0.12, 0.05, 1.6), 0.02, 3), blue, (x, 0, 1.12), tint=0.58)
        for i in range(kit.pick(3, 3, 0)):
            put(kit, base, kit.box((0.86, 0.03, 0.035), 0.012, 1), dark, (0, -0.005, 2.1 + 0.075 * i), tint=0.4)
    # The door.
    door = Matrix.Translation((0, -0.66, 0))
    put(kit, door, kit.box((1.0, 0.07, 2.0), 0.03, 3), pale, (0, 0, 1.24), tint=0.6)
    put(kit, door, kit.box((0.88, 0.07, 1.88), 0.03, 3), blue, (0, -0.014, 1.24), tint=0.55)
    put(kit, door, kit.box((0.62, 0.05, 0.72), 0.04, 3), blue, (0, -0.036, 0.76), tint=0.7)
    # A crescent moon, made from the outlines of two circles.
    count = kit.pick(20, 12, 7)
    outer = [(0.17 * math.cos(a), 0.17 * math.sin(a)) for a in [math.radians(60 + 240 * i / count) for i in range(count + 1)]]
    start, end = outer[-1], outer[0]
    middle, r = 0.125, math.hypot(outer[0][0] - 0.125, outer[0][1])
    first = math.atan2(start[1], start[0] - middle)
    last = math.atan2(end[1], end[0] - middle)
    inner = [(middle + r * math.cos(a), r * math.sin(a)) for a in [first % (2 * math.pi) + (last % (2 * math.pi) - first % (2 * math.pi)) * i / count for i in range(1, count)]]
    put(kit, door, kit.plate(outer + inner, 0.05, 0.012, 2), paint("sunshine", 0.3), (0.02, -0.045, 1.82), tint=0.6)
    put(kit, door, kit.box((0.2, 0.04, 0.12), 0.025, 3), pale, (0.3, -0.05, 1.32), tint=0.6)
    put(kit, door, kit.box((0.09, 0.03, 0.06), 0.012, 2), paint("leaf", 0.3), (0.27, -0.07, 1.32), tint=0.6)
    put(kit, door, kit.box((0.05, 0.08, 0.26), 0.02, 3), dark, (0.36, -0.08, 1.12), tint=0.5)
    for z in (0.45, 1.24, 2.04):
        put(kit, door, kit.rod(0.035, 0.16, 16, 0.01), metal("steel", 0.3), (-0.5, -0.03, z), tint=0.6)
    # The roof: a shallow dome that lets in light.
    kit.add(kit.box((1.46, 1.46, 0.12), 0.05, 4), pale, at=(0, 0, 2.5), tint=0.5)
    kit.add(kit.box((1.24, 1.24, 0.24), 0.11, 6), pale, at=(0, 0, 2.58), tint=0.65)
    kit.add(kit.rod(0.065, 0.42, 22, 0.012), dark, at=(-0.42, 0.42, 2.72), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.06), (0.05, 0.055), (0.1, 0.02), (0.1, 0.0), (0.0, 0.0)], 24, sharp=50), dark, at=(-0.42, 0.42, 2.9), tint=0.6)
