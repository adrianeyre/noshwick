"""The machine that looks inside luggage: a round-shouldered tunnel over a belt, with a tray going in."""

import math

from airport import bag, hazard, screen
from city import cut
from kit import metal, paint, plain
from shop import put, spot


def build(kit):
    cream, blue, dark, chrome = paint("cream", 0.34, edges=0.45), paint("sky", 0.32, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.28, 0.9)
    # The table under the belt.
    put(kit, spot((0, 0, 0.62)), kit.box((3.86, 1.02, 0.2), 0.08, 4), chrome, tint=0.5)
    put(kit, spot((0, 0, 0.72)), kit.box((3.74, 0.82, 0.05), 0.02, 2), dark, tint=0.5)
    for i in range(16 if kit.detail != "low" else 0):
        put(kit, spot((-1.75 + 0.233 * i, 0, 0.748)), kit.box((0.02, 0.8, 0.012), 0.004, 1), plain("#6d6a78", 0.7), tint=0.5, density=0.5)
    for x in (-1.6, 1.6):
        for y in (-0.36, 0.36):
            put(kit, spot((x, y, 0.27)), kit.box((0.12, 0.12, 0.54), 0.03, 3), chrome, tint=0.5)
            put(kit, spot((x, y, 0.03)), kit.rod(0.1, 0.06, 20, 0.02), dark, tint=0.5)
    # The tunnel.
    hood = kit.box((1.9, 1.5, 1.86), 0.24, 6)
    hood.transform(spot((0, 0, 0.99)))
    hole = kit.box((3.0, 0.86, 0.72), 0.08, 3)
    hole.transform(spot((0, 0, 1.09)))
    kit.add(cut(kit, hood, [hole]), cream, tint=0.6)
    put(kit, spot((0, 0, 0.09)), kit.box((1.96, 1.54, 0.18), 0.05, 3), dark, tint=0.5)
    for turn in (0, 180):
        side = spot((0, 0, 0), (0, 0, turn))
        put(kit, side @ spot((0, -0.752, 0.42)), kit.box((1.44, 0.04, 0.4), 0.03, 3), blue, tint=0.5)
        hazard(kit, side @ spot((0, -0.752, 1.62)), 1.3, 0.12)
        # The flaps, in strips that hang over each end of the tunnel.
        for i in range(6):
            put(kit, side @ spot((0.93, -0.36 + 0.144 * i, 1.12)), kit.box((0.03, 0.135, 0.68), 0.01, 1), plain("#6d6a78", 0.55), tint=0.35 + 0.1 * (i % 3))
        put(kit, side @ spot((0.945, 0, 1.47)), kit.box((0.05, 0.92, 0.07), 0.02, 2), dark, tint=0.5)
    # What the machine sees: a case with a teddy bear and a key in it.
    view = spot((0, -0.76, 1.09))
    put(kit, view, kit.box((1.08, 0.08, 0.66), 0.05, 4), dark, tint=0.45)
    put(kit, view @ spot((0, -0.036, 0)), kit.box((0.96, 0.03, 0.54), 0.02, 2), paint("#bfe3e6", 0.16, edges=0), tint=0.6)
    seen, ink = paint("pumpkin", 0.25, edges=0), paint("sky", 0.25, edges=0)
    put(kit, view @ spot((0, -0.052, -0.02)), kit.box((0.7, 0.014, 0.4), 0.006, 1), paint("sunshine", 0.25, edges=0), tint=0.6)
    for x, z, r in ((-0.14, 0.03, 0.09), (-0.21, 0.11, 0.035), (-0.07, 0.11, 0.035), (-0.14, -0.1, 0.1)):
        put(kit, view @ spot((x, -0.062, z)), kit.rod(r, 0.014, 24, 0.004), seen, turn=(90, 0, 0), tint=0.6)
    put(kit, view @ spot((0.17, -0.062, 0.06)), kit.ring(0.045, 0.014, 20, 6), ink, turn=(90, 0, 0), tint=0.5)
    put(kit, view @ spot((0.17, -0.062, -0.07)), kit.box((0.026, 0.02, 0.2), 0.006, 1), ink, tint=0.5)
    put(kit, view @ spot((0.2, -0.062, -0.14)), kit.box((0.06, 0.02, 0.026), 0.006, 1), ink, tint=0.5)
    # Lamps on top, a tray waiting, and a bag that has come through.
    for x, colour in ((-0.5, "leaf"), (0.5, "barn red")):
        put(kit, spot((x, 0, 1.9)), kit.lathe([(0.0, 0.07), (0.05, 0.06), (0.09, 0.02), (0.1, -0.03)], 24), paint(colour, 0.12, edges=0), tint=0.8)
    tray = plain("sunshine", 0.5)
    put(kit, spot((-1.42, 0, 0.77)), kit.box((0.76, 0.62, 0.04), 0.015, 2), tray, tint=0.5)
    for x, y, w, d in ((0, -0.31, 0.8, 0.04), (0, 0.31, 0.8, 0.04), (-0.39, 0, 0.04, 0.64), (0.39, 0, 0.04, 0.64)):
        put(kit, spot((-1.42 + x, y, 0.83)), kit.box((w, d, 0.16), 0.015, 2), tray, tint=0.55)
    put(kit, spot((-1.5, 0.05, 0.86)), kit.ball((0.3, 0.22, 0.16), 24), plain("barn red", 0.6), tint=0.5)
    put(kit, spot((-1.24, -0.08, 0.83)), kit.rod(0.07, 0.1, 20, 0.02), metal("sunshine", 0.3), tint=0.6)
    bag(kit, spot((1.44, 0, 0.75), (0, 0, 8)), "deep leaf", (0.76, 0.5, 0.42), "cream", detailed=False)
