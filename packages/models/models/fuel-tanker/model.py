"""A green tanker with a round cream tank, which brings aeroplanes their fuel."""

import math

from airport import beacon, hazard, plane_sign, resized
from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain
from school import bar, straight
from shop import put, spot


def build(kit):
    green, cream, sun, dark, chrome = paint("deep leaf", 0.26, edges=0.4), paint("cream", 0.24, edges=0.35), paint("sunshine", 0.3), plain("charcoal", 0.55), metal("steel", 0.22, 0.9)
    spots = [(1.08, -2.2), (-1.08, -2.2), (1.08, 0.95), (-1.08, 0.95), (1.08, 2.18), (-1.08, 2.18)]
    cab = [(-3.12, 0.5), (-3.16, 1.24), (-3.0, 2.3), (-2.84, 2.46), (-1.62, 2.46), (-1.58, 2.3), (-1.58, 0.5)]
    body(kit, cab, 1.26, green, radius=0.12, taper=0.93, waist=1.28, cutters=wells(kit, 0.6, spots[:2], 0.4))
    kit.add(kit.box((1.5, 6.0, 0.3), 0.06, 2), dark, at=(0, 0.1, 0.66), density=0.35)
    wheels(kit, 0.51, 0.38, spots, hub="cream", cap="barn red")
    for x, y in spots[:2]:
        arch(kit, math.copysign(1.255, x), y, 0.585, 0.06, 0.1)
    # The tank lies on its saddle, with bands, lids and a walkway on top.
    half = 2.28
    ends = [(0.0, half), (0.5, half - 0.03), (0.82, half - 0.12), (1.0, half - 0.28), (1.06, half - 0.48)]
    tank = [*ends, *[(r, -z) for r, z in reversed(ends)]]
    lie = spot((0, 0.86, 1.86), (90, 0, 0))
    put(kit, lie, kit.lathe(tank, 72, sharp=60), cream, tint=0.55)
    for y in ((-1.55, -0.52, 0.52, 1.55) if kit.detail != "low" else (-1.55, 1.55)):
        put(kit, lie @ spot((0, 0, y)), kit.ring(1.06, 0.026, 64, 6), chrome, tint=0.55)
    put(kit, lie, kit.lathe([(1.05, 0.3), (1.072, 0.28), (1.072, -0.28), (1.05, -0.3)], 72, sharp=60), green, tint=0.55)
    put(kit, spot((0, 0.86, 0.86)), kit.box((1.5, 4.1, 0.3), 0.08, 3), dark, tint=0.45)
    for way in (-1, 1):
        put(kit, spot((way * 1.06, 0.86, 1.86)), kit.rod(0.36, 0.06, 48, 0.014), sun, turn=(0, 90, 0), tint=0.6)
        plane_sign(kit, spot((way * 1.096, 0.86, 1.86), (0, 0, 90 * way)), 0.52, paint("barn red", 0.3), 0.026, 45)
        put(kit, spot((way * 1.08, 1.56, 1.08)), kit.box((0.44, 2.6, 0.07), 0.03, 3), green, tint=0.5)
        # Doors, windows, steps, mirrors and lamps.
        tilt = -way * math.degrees(math.atan2(0.09, 1.2))
        put(kit, spot((way * 1.226, -2.34, 1.82), (0, tilt, 0)), kit.box((0.05, 0.86, 0.7), 0.022, 3), glass(), tint=0.6)
        for y in (-2.84, -1.82):
            put(kit, spot((way * 1.262, y, 1.0)), kit.box((0.014, 0.02, 0.6), 0.004, 1), dark, density=0.5)
        put(kit, spot((way * 1.27, -1.98, 1.22)), kit.box((0.04, 0.18, 0.05), 0.016, 2), chrome, tint=0.6)
        put(kit, spot((way * 1.262, -2.36, 1.36)), kit.box((0.03, 1.42, 0.08), 0.01, 1), sun, tint=0.6)
        bar(kit, [(way * 1.2, -3.0, 2.14), (way * 1.36, -3.1, 2.1)], 0.026, dark)
        put(kit, spot((way * 1.38, -3.1, 1.88)), kit.box((0.08, 0.14, 0.4), 0.035, 3), dark, tint=0.6)
        lamp(kit, (way * 0.88, -3.15, 0.98), 0.14, turn=(90, 0, 0))
        put(kit, spot((way * 0.88, -3.15, 0.76)), kit.box((0.22, 0.05, 0.08), 0.022, 2), paint("pumpkin", 0.15, edges=0), tint=0.7)
        put(kit, spot((way * 0.92, 3.13, 0.86)), kit.box((0.26, 0.05, 0.14), 0.025, 2), paint("#e2402f", 0.14, edges=0), tint=0.7)
        # A cabinet with a hose coiled on it.
        put(kit, spot((way * 0.98, -0.62, 0.72)), kit.box((0.5, 1.5, 0.5), 0.06, 3), green, tint=0.45)
        put(kit, spot((way * 1.235, -0.25, 0.72)), kit.ring(0.15, 0.04, 32, 10), dark, turn=(0, 90, 0), tint=0.6)
        put(kit, spot((way * 1.235, -0.92, 0.72)), kit.box((0.04, 0.6, 0.34), 0.016, 2), chrome, tint=0.5)
        if kit.detail != "low":
            straight(kit, [(way * 0.34, -0.9, 2.86), (way * 0.34, -0.9, 3.14), (way * 0.34, 2.6, 3.14), (way * 0.34, 2.6, 2.86)], 0.028, chrome)
    put(kit, spot((0, 0.86, 2.92)), kit.box((0.62, 3.6, 0.06), 0.02, 2), dark, tint=0.55)
    for y in (-0.3, 0.86, 2.0):
        put(kit, spot((0, y, 2.98)), kit.rod(0.2, 0.12, 36, 0.03), chrome, tint=0.55)
        put(kit, spot((0, y, 3.05)), kit.box((0.24, 0.05, 0.05), 0.016, 2), dark, tint=0.5)
    # Windscreen, grille and bumpers.
    lean = math.degrees(math.atan2(0.16, 1.06))
    put(kit, spot((0, -3.085, 1.82), (-lean, 0, 0)), kit.box((2.12, 0.06, 0.76), 0.09, 5), glass(), tint=0.6)
    for x in (-0.68, 0.36):
        bar(kit, [(x, -3.17, 1.46), (x + 0.36, -3.13, 1.76)], 0.016, dark, segments=8)
    put(kit, spot((0, -3.15, 1.04)), kit.box((1.24, 0.07, 0.46), 0.06, 3), dark, tint=0.4)
    for i in range(kit.pick(5, 5, 2)):
        put(kit, spot((0, -3.185, 0.88 + i * 0.08)), kit.box((1.12, 0.03, 0.03), 0.01, 1), chrome, tint=0.6)
    put(kit, spot((0, -3.12, 0.56)), kit.box((2.46, 0.2, 0.24), 0.07, 4), chrome, tint=0.55)
    put(kit, spot((0, 3.1, 0.56)), kit.box((2.3, 0.16, 0.24), 0.06, 4), dark, tint=0.5)
    hazard(kit, spot((0, 3.19, 0.56), (0, 0, 180)), 2.0, 0.15, thick=0.02)
    # A ladder up the back of the tank.
    for x in (-0.2, 0.2):
        bar(kit, [(x, 3.17, 0.8), (x, 3.17, 2.3), (x, 2.9, 2.82)], 0.026, chrome, 14)
    for i in range(kit.pick(5, 5, 0)):
        bar(kit, [(-0.2, 3.17, 1.0 + 0.27 * i), (0.2, 3.17, 1.0 + 0.27 * i)], 0.02, chrome, segments=10)
    beacon(kit, (0, -2.2, 2.44), 0.13)
    resized(kit, 0.93)
