"""A red polar research hut on legs, with steps, round windows, an aerial, a flue and snow on its roof."""

import math

from harbour import pane, railing, shift
from kit import metal, paint, plain
from shop import HERE, put, spot
from snow import drift


def build(kit):
    red, cream, dark, steel = paint("barn red", 0.42), paint("cream", 0.45), plain("#4a4552", 0.7), metal("steel", 0.38)
    w, d, floor, wall = 4.5, 2.7, 0.62, 2.15
    front = -d / 2
    for x in (-1.9, 0, 1.9):
        for y in (-1.0, 1.0):
            put(kit, HERE, kit.box((0.2, 0.2, floor), 0.03, 2), dark, (x, y, floor / 2), tint=0.5)
            put(kit, HERE, kit.box((0.42, 0.42, 0.08), 0.025, 2), dark, (x, y, 0.04), tint=0.5)
        kit.add(kit.tube([(x, -1.0, 0.1), (x, 1.0, 0.55)], [0.03, 0.03], 8, 1), steel, tint=0.5)
    put(kit, HERE, kit.box((w + 0.1, d + 0.1, 0.16), 0.03, 2), dark, (0, 0, floor + 0.08), tint=0.45)
    put(kit, HERE, kit.box((w, d, wall), 0.1, 4), red, (0, 0, floor + 0.14 + wall / 2), tint=0.5)
    # Ribs between the panels, and a cream band under the eaves.
    for x in (-1.5, -0.75, 0, 0.75, 1.5) if kit.detail != "low" else ():
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.05, 0.03, wall - 0.36), 0.012, 1), paint("#a92f24", 0.5), (x, y * (d / 2 + 0.005), floor + 0.14 + wall / 2 - 0.08), tint=0.4)
    put(kit, HERE, kit.box((w + 0.03, d + 0.03, 0.2), 0.02, 2), cream, (0, 0, floor + wall - 0.08), tint=0.6)
    top = floor + 0.14 + wall
    slab = [(-d / 2 - 0.22, 0.0), (d / 2 + 0.22, 0.0), (d / 2 + 0.22, 0.08), (0, 0.44), (-d / 2 - 0.22, 0.08)]
    put(kit, spot((0, 0, top - 0.02), (0, 0, 90)), kit.plate(slab, w + 0.36, 0.03, 2), dark, tint=0.5)
    # Snow lies thickly on the roof, but not on its very edges.
    lumps = []
    for i in range(9):
        x = -2.0 + 0.5 * i
        for y in (-1.05, -0.5, 0, 0.5, 1.05):
            z = top + 0.4 - 0.24 * abs(y)
            lumps.append(((x, y, z), (0.86, 0.8, 0.42 + 0.07 * math.sin(i * 2.1 + y * 3))))
    lumps = [(c, s) for c, s in lumps if not (c[0] > 1.2 and c[1] > 0.3)]
    drift(kit, HERE, lumps, (3600, 1200, 300), 0.04, smooth=12, floor=top + 0.06)
    # The door is up a few steps.
    put(kit, spot((-1.18, front - 0.02, floor + 1.03)), kit.box((1.0, 0.08, 1.78), 0.04, 3), cream, tint=0.6)
    put(kit, spot((-1.18, front - 0.055, floor + 1.01)), kit.box((0.82, 0.08, 1.62), 0.05, 3), paint("sunshine", 0.4), tint=0.5)
    pane(kit, spot((-1.18, front - 0.1, floor + 1.42)), 0.36, 0.36, "cream", 0.04, 0.17)
    kit.add(kit.tube([(-0.9, front - 0.1, floor + 0.86), (-0.9, front - 0.16, floor + 0.92), (-0.9, front - 0.16, floor + 1.12), (-0.9, front - 0.1, floor + 1.18)], [0.022, 0.022], 8, 10), steel, tint=0.6)
    put(kit, HERE, kit.box((1.3, 0.62, 0.07), 0.02, 2), steel, (-1.18, front - 0.34, floor + 0.1), tint=0.5)
    for i in range(3):
        put(kit, HERE, kit.box((1.0, 0.26, 0.05), 0.015, 2), steel, (-1.18, front - 0.62 - 0.17 * i, 0.55 - 0.18 * i), tint=0.45)
    rail = paint("sunshine", 0.4)
    railing(kit, [(-1.78, front - 0.08, floor + 0.13), (-1.78, front - 0.62, floor + 0.13)], rail, 0.8, 2, 0.024)
    railing(kit, [(-0.56, front - 0.08, floor + 0.13), (-0.56, front - 0.62, floor + 0.13)], rail, 0.8, 2, 0.024)
    for x in (0.3, 1.45):
        pane(kit, spot((x, front - 0.01, floor + 1.35)), 0.84, 0.7, "cream", 0.07, 0.16)
        pane(kit, spot((x - 0.5, -front + 0.01, floor + 1.35), (0, 0, 180)), 0.84, 0.7, "cream", 0.07, 0.16)
    for side in (-1, 1):
        pane(kit, spot((side * (w / 2 + 0.01), 0, floor + 1.35), (0, 0, 90 * side)), 0.84, 0.7, "cream", 0.07, 0.16)
    # On the roof: a flue, an aerial with a small dish, and a wind gauge.
    kit.add(kit.tube([(1.75, 0.75, top), (1.75, 0.75, top + 0.92)], [0.1, 0.1], 18, 1), steel, tint=0.5)
    put(kit, spot((1.75, 0.75, top + 0.9)), kit.lathe([(0.0, 0.16), (0.2, 0.04), (0.2, 0.0), (0.0, 0.02)], 24, sharp=50), dark, tint=0.5)
    dish = spot((1.3, -0.62, top + 0.62), (58, 0, 30))
    kit.add(kit.tube([(1.3, -0.6, top), (1.3, -0.6, top + 0.62)], [0.045, 0.04], 10, 1), steel, tint=0.5)
    put(kit, dish, kit.lathe([(0.0, 0.0), (0.2, 0.03), (0.37, 0.13), (0.4, 0.17), (0.37, 0.17), (0.2, 0.07), (0.0, 0.04)], 36, sharp=60), cream, tint=0.6)
    put(kit, dish, kit.rod(0.02, 0.3, 8), steel, (0, 0, 0.18), tint=0.5)
    put(kit, dish, kit.ball((0.07, 0.07, 0.07), 12), red, (0, 0, 0.33), tint=0.5)
    # Snow has blown against the back and the legs.
    drift(kit, HERE, [((-2.0 + 0.5 * i, 1.38 + 0.08 * math.sin(i * 2), 0.0), (0.8, 0.62, 0.6 + 0.2 * math.sin(i * 1.3))) for i in range(9)] + [((x, -1.05, 0.0), (0.6, 0.55, 0.3)) for x in (0.0, 1.9)], (2000, 700, 200), 0.045, smooth=10)
    shift(kit, y=0.3)
