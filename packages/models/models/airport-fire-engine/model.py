"""An airport fire engine: broad, red and tall, with a water cannon on its roof and big wheels."""

import math

from airport import beacon, hazard, resized
from city import arch, body, glass, lamp, wells, wheels
from kit import metal, paint, plain
from school import bar, straight
from shop import put, spot


def build(kit):
    red, cream, sun, dark, chrome = paint("barn red", 0.25, edges=0.4), paint("cream", 0.32, edges=0.4), paint("sunshine", 0.32), plain("charcoal", 0.55), metal("steel", 0.24, 0.9)
    spots = [(1.18, -1.85), (-1.18, -1.85), (1.18, 0.75), (-1.18, 0.75), (1.18, 2.08), (-1.18, 2.08)]
    # The cab, mostly glass, and the tall body behind it.
    cab = [(-2.88, 0.62), (-2.92, 1.36), (-2.7, 2.5), (-2.56, 2.62), (-1.22, 2.62), (-1.22, 0.62)]
    body(kit, cab, 1.36, red, radius=0.12, taper=0.93, waist=1.4, steps=2, cutters=wells(kit, 0.66, spots[:2], 0.4))
    body(kit, [(-1.3, 0.62), (-1.3, 2.78), (2.86, 2.78), (2.94, 2.66), (2.94, 0.62)], 1.4, red, tint=0.55, radius=0.12, steps=2, cutters=wells(kit, 0.66, spots[2:], 0.4))
    kit.add(kit.box((2.2, 5.5, 0.34), 0.08, 2), dark, at=(0, 0, 0.62), density=0.3)
    wheels(kit, 0.56, 0.42, spots, hub="cream", cap="sunshine")
    for x, y in spots:
        if kit.detail != "low":
            arch(kit, math.copysign(1.375, x), y, 0.64, 0.07, 0.12)
    lean = math.degrees(math.atan2(0.22, 1.14))
    put(kit, spot((0, -2.835, 1.93), (-lean, 0, 0)), kit.box((2.34, 0.06, 0.92), 0.1, 5), glass(), tint=0.6)
    put(kit, spot((0, -2.855, 1.93), (-lean, 0, 0)), kit.box((0.07, 0.06, 0.92), 0.02, 2), red, tint=0.6)
    for x in (-0.75, 0.4):
        bar(kit, [(x, -2.94, 1.5), (x + 0.4, -2.89, 1.86)], 0.018, dark, segments=8)
    for way in (-1, 1):
        # Doors with tall windows, a cream stripe and three shutters.
        tilt = -way * math.degrees(math.atan2(0.095, 1.2))
        put(kit, spot((way * 1.327, -2.02, 1.98), (0, tilt, 0)), kit.box((0.05, 0.98, 0.84), 0.022, 3), glass(), tint=0.6)
        for y in (-2.58, -1.46):
            put(kit, spot((way * 1.362, y, 1.06)), kit.box((0.014, 0.022, 0.66), 0.004, 1), dark, density=0.5)
        put(kit, spot((way * 1.372, -1.62, 1.3)), kit.box((0.04, 0.2, 0.05), 0.016, 2), chrome, tint=0.6)
        put(kit, spot((way * 1.4, 0.86, 1.42)), kit.box((0.04, 4.0, 0.16), 0.014, 2), cream, tint=0.65)
        put(kit, spot((way * 1.365, -2.05, 1.42)), kit.box((0.04, 1.5, 0.16), 0.014, 2), cream, tint=0.65)
        for i in range(3):
            y = -0.5 + 1.32 * i
            put(kit, spot((way * 1.4, y, 2.08)), kit.box((0.05, 1.16, 0.96), 0.03, 3), chrome, tint=0.5)
            for j in range(kit.pick(6, 6, 2)):
                n = kit.pick(6, 6, 2)
                put(kit, spot((way * 1.428, y, 1.68 + 0.82 * (j + 0.5) / n)), kit.box((0.018, 1.08, 0.05), 0.008, 1), paint("#cfd8df", 0.35, 0.3), tint=0.5, density=0.7)
            put(kit, spot((way * 1.44, y, 1.65)), kit.box((0.03, 0.3, 0.05), 0.012, 2), dark, tint=0.5)
        # Mirrors.
        bar(kit, [(way * 1.3, -2.74, 2.26), (way * 1.42, -2.86, 2.24)], 0.028, dark)
        put(kit, spot((way * 1.42, -2.88, 2.02)), kit.box((0.09, 0.14, 0.42), 0.04, 3), dark, tint=0.6)
        lamp(kit, (way * 0.98, -2.9, 1.08), 0.15, turn=(90, 0, 0))
        put(kit, spot((way * 0.98, -2.9, 0.84)), kit.box((0.26, 0.05, 0.09), 0.025, 2), paint("pumpkin", 0.15, edges=0), tint=0.7)
        put(kit, spot((way * 1.12, 2.95, 1.12)), kit.box((0.2, 0.05, 0.42), 0.025, 2), paint("#e2402f", 0.14, edges=0), tint=0.7)
        beacon(kit, (way * 0.95, -1.95, 2.6), 0.16, "sky")
        # Rails along the roof.
        if kit.detail != "low":
            straight(kit, [(way * 1.18, -0.2, 2.76), (way * 1.18, -0.2, 2.98), (way * 1.18, 2.7, 2.98), (way * 1.18, 2.7, 2.76)], 0.035, chrome)
    # The front: a grille, a bumper with stripes, and a badge.
    put(kit, spot((0, -2.92, 1.08)), kit.box((1.4, 0.07, 0.42), 0.06, 3), dark, tint=0.4)
    for i in range(kit.pick(5, 5, 2)):
        put(kit, spot((0, -2.955, 0.93 + i * 0.075)), kit.box((1.28, 0.03, 0.028), 0.01, 1), chrome, tint=0.6)
    for y, turn in ((-2.9, 0), (2.92, 180)):
        put(kit, spot((0, y, 0.62)), kit.box((2.7, 0.2, 0.28), 0.08, 4), cream, tint=0.55)
        hazard(kit, spot((0, y - math.copysign(-0.105, y), 0.62), (0, 0, turn)), 2.2, 0.16, thick=0.02)
    # A ladder on the back, and a hose on its reel.
    for x in (-0.95, -0.5):
        bar(kit, [(x, 2.99, 0.86), (x, 2.99, 2.7)], 0.03, chrome)
    for i in range(kit.pick(6, 6, 0)):
        bar(kit, [(-0.95, 2.99, 1.0 + 0.3 * i), (-0.5, 2.99, 1.0 + 0.3 * i)], 0.022, chrome, segments=10)
    put(kit, spot((0.42, 2.95, 1.86)), kit.box((1.0, 0.05, 1.0), 0.04, 3), dark, tint=0.4)
    for r in kit.pick((0.4, 0.31, 0.22), (0.4, 0.31, 0.22), (0.36,)):
        put(kit, spot((0.42, 2.975, 1.86)), kit.ring(r, 0.045, 32, 8), sun, turn=(90, 0, 0), tint=0.5)
    put(kit, spot((0.42, 2.98, 1.86)), kit.rod(0.15, 0.09, 32, 0.02), red, turn=(90, 0, 0), tint=0.6)
    # The water cannon.
    put(kit, spot((0, -0.7, 2.82)), kit.rod(0.34, 0.14, 40, 0.03), dark, tint=0.5)
    put(kit, spot((0, -0.7, 2.98)), kit.box((0.42, 0.42, 0.26), 0.08, 4), sun, tint=0.5)
    gun = spot((0, -0.78, 3.12), (12, 0, 0))
    put(kit, gun, kit.lathe([(0.0, -0.4), (0.13, -0.4), (0.15, -0.3), (0.13, 0.1), (0.1, 0.75), (0.1, 0.8), (0.14, 0.86), (0.14, 1.02), (0.09, 1.02), (0.07, 0.9), (0.0, 0.88)], 32, sharp=50), red, turn=(90, 0, 0), tint=0.55)
    put(kit, gun, kit.ring(0.125, 0.025, 32, 8), chrome, (0, -0.45, 0), (90, 0, 0), tint=0.6)
    put(kit, spot((0, 1.3, 2.84)), kit.box((1.5, 1.9, 0.16), 0.05, 3), cream, tint=0.5)
    put(kit, spot((0, 1.3, 2.95)), kit.box((1.0, 1.4, 0.1), 0.04, 3), dark, tint=0.5)
    resized(kit, 0.93)
