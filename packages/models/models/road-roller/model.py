"""A road roller with a wide steel drum in front, a canopy over its seat and two rubber tyres behind."""

import math

from building_site import beacon, beam, iron, pole, ram, warning
from city import body, lamp, wheels
from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    red, cream, dark, steel = paint("barn red", 0.26, edges=0.5), paint("cream", 0.34, edges=0.4), plain("charcoal", 0.5), metal("steel", 0.3, 0.75)
    # The drum, its frame and the scraper that keeps it clean.
    y, r = -1.08, 0.66
    kit.add(kit.lathe([(0.0, -0.84), (r * 0.72, -0.84), (r * 0.76, -0.93), (r - 0.03, -0.95), (r, -0.92), (r, 0.92), (r - 0.03, 0.95), (r * 0.76, 0.93), (r * 0.72, 0.84), (0.0, 0.84)], 88, sharp=40), steel, at=(0, y, r), turn=(0, 90, 0), tint=0.5)
    for side in (-1, 1):
        kit.add(kit.rod(0.2, 0.12, 30, 0.03), red, at=(side * 0.87, y, r), turn=(0, 90, 0), tint=0.5)
        for i in range(kit.pick(6, 6, 0)):
            a = 2 * math.pi * i / 6
            kit.add(kit.rod(0.03, 0.05, 8, 0.008), dark, at=(side * 0.94, y + 0.13 * math.cos(a), r + 0.13 * math.sin(a)), turn=(0, 90, 0), tint=0.6, density=0.6)
        beam(kit, (side * 0.985, y - 0.1, r), (side * 0.985, y + 0.95, r + 0.06), 0.09, 0.2, red, 0.035, 0.55)
    kit.add(kit.box((2.06, 0.18, 0.26), 0.06, 4), red, at=(0, y + 0.86, r + 0.08), tint=0.5)
    beam(kit, (-0.95, y + 0.69, r * 0.75), (0.95, y + 0.69, r * 0.75), 0.04, 0.16, iron(), 0.012, 0.5)
    # The body behind the joint.
    kit.add(kit.rod(0.13, 0.52, 24, 0.03), dark, at=(0, -0.05, 0.72), tint=0.4)
    kit.add(kit.box((0.5, 0.5, 0.24), 0.05, 3), iron(), at=(0, -0.02, 0.66), tint=0.5)
    shell = [(0.12, 0.55), (0.12, 1.05), (0.2, 1.12), (0.95, 1.12), (1.05, 1.3), (1.5, 1.28), (1.7, 1.14), (1.76, 0.9), (1.76, 0.55)]
    body(kit, shell, 0.62, red, tint=0.5, radius=0.09, steps=5)
    kit.add(kit.box((0.8, 0.05, 0.36), 0.03, 3), dark, at=(0, 1.755, 0.88), tint=0.4)
    for i in range(kit.pick(5, 4, 0)):
        kit.add(kit.box((0.74, 0.045, 0.026), 0.01, 1), cream, at=(0, 1.775, 0.76 + 0.06 * i), tint=0.6, density=0.7)
    kit.add(kit.box((1.26, 1.5, 0.08), 0.03, 2), cream, at=(0, 0.94, 0.66), tint=0.6)
    wheels(kit, 0.54, 0.38, [(0.8, 1.1), (-0.8, 1.1)], hub="cream", cap="barn red")
    for side in (-1, 1):
        kit.add(kit.box((0.36, 0.56, 0.06), 0.02, 2), iron(), at=(side * 0.78, 0.3, 0.62), tint=0.5)
        count = kit.steps(16, 7)
        points = [(math.cos(math.pi * (0.08 + 0.84 * i / count)), math.sin(math.pi * (0.08 + 0.84 * i / count))) for i in range(count + 1)]
        outline = [(0.64 * c, 0.64 * s) for c, s in points] + [(0.59 * c, 0.59 * s) for c, s in reversed(points)]
        kit.add(kit.plate(outline, 0.4, 0.016, 2), red, at=(side * 0.8, 1.1, 0.54), turn=(0, 0, 90), tint=0.6)
        lamp(kit, (side * 0.42, 1.77, 1.08), 0.055, colour="#e2402f", turn=(-90, 0, 0))
        # The canopy's four posts.
        for foot, top in (((side * 0.56, 0.2, 1.05), (side * 0.6, 0.22, 2.5)), ((side * 0.56, 1.4, 1.2), (side * 0.6, 1.42, 2.5))):
            pole(kit, foot, top, 0.036, cream, (14, 8, 5), 0.55)
    kit.add(kit.box((1.5, 1.62, 0.1), 0.045, 4), red, at=(0, 0.8, 2.52), tint=0.5)
    kit.add(kit.box((1.28, 1.4, 0.08), 0.036, 3), red, at=(0, 0.8, 2.57), tint=0.65)
    for x in (-0.45, 0.45):
        lamp(kit, (x, -0.03, 2.5), 0.075)
    beacon(kit, (0.0, 1.2, 2.58), 0.07)
    # The seat and the steering wheel.
    kit.add(kit.box((0.52, 0.48, 0.14), 0.05, 4), dark, at=(0, 0.82, 1.24), tint=0.5)
    kit.add(kit.box((0.52, 0.13, 0.5), 0.055, 4), dark, at=(0, 1.08, 1.48), turn=(-9, 0, 0), tint=0.55)
    kit.add(kit.box((0.62, 0.2, 0.36), 0.06, 4), cream, at=(0, 0.24, 1.24), turn=(-14, 0, 0), tint=0.55)
    pole(kit, (0, 0.27, 1.38), (0, 0.4, 1.56), 0.03, dark, (14, 8, 5))
    kit.add(kit.ring(0.21, 0.025, 40, 9), dark, at=(0, 0.405, 1.565), turn=(-36, 0, 0), tint=0.5)
    pole(kit, (-0.2, 0.405, 1.565), (0.2, 0.405, 1.565), 0.018, dark, (10, 6, 4))
    kit.add(kit.box((1.1, 0.04, 0.17), 0.016, 2), warning(width=0.12), at=(0, y + 0.76, r + 0.12), tint=0.5)
