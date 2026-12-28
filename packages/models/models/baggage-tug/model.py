"""A little yellow tug that pulls the luggage carts, with an open seat and a flashing lamp."""

import math

from airport import beacon, hazard, resized
from city import arch, body, lamp, on_skin, wells, wheels
from kit import metal, paint, plain
from school import bar, canvas
from shop import put, spot


def build(kit):
    yellow, dark, chrome = paint("sunshine", 0.28, edges=0.45), plain("charcoal", 0.6), metal("steel", 0.24)
    spots = [(0.7, -0.88), (-0.7, -0.88), (0.7, 0.88), (-0.7, 0.88)]
    side = [(-1.36, 0.3), (-1.4, 0.72), (-1.3, 0.92), (-0.5, 1.04), (-0.34, 1.0), (-0.3, 0.52), (0.4, 0.52), (0.44, 0.86), (1.32, 0.86), (1.38, 0.74), (1.38, 0.3)]
    skin = body(kit, side, 0.8, yellow, radius=0.09, cutters=wells(kit, 0.4, spots))
    kit.add(kit.box((1.3, 2.5, 0.2), 0.05, 2), dark, at=(0, 0, 0.36), density=0.3)
    wheels(kit, 0.35, 0.27, spots, hub="cream", cap="barn red")
    for x, y in spots:
        arch(kit, math.copysign(0.785, x), y, 0.385, 0.05, 0.09)
    # The seat, the wheel and the levers.
    put(kit, spot((0, 0.36, 0.72)), kit.box((1.0, 0.5, 0.18), 0.07, 4), canvas("barn red"), tint=0.5)
    put(kit, spot((0, 0.64, 1.02), (-10, 0, 0)), kit.box((1.0, 0.16, 0.56), 0.07, 4), canvas("barn red"), tint=0.55)
    bar(kit, [(-0.22, -0.4, 0.95), (-0.22, -0.16, 1.18)], 0.035, dark)
    put(kit, spot((-0.22, -0.13, 1.2), (48, 0, 0)), kit.ring(0.2, 0.03, 36, 10), dark, tint=0.5)
    for turn in (0, 60, 120):
        put(kit, spot((-0.22, -0.13, 1.2), (48, 0, 0)) @ spot((0, 0, 0), (0, 0, turn)), kit.box((0.38, 0.035, 0.025), 0.008, 1), dark, tint=0.5)
    for x, colour in ((0.25, "barn red"), (0.38, "deep leaf")):
        bar(kit, [(x, -0.36, 0.98), (x, -0.24, 1.18)], 0.018, chrome)
        put(kit, spot((x, -0.23, 1.2)), kit.ball((0.09, 0.09, 0.09), 18), paint(colour, 0.2), tint=0.6)
    # A frame behind the seat, with the lamp on top.
    for x in (-1, 1):
        bar(kit, [(x * 0.56, 0.86, 0.84), (x * 0.56, 0.82, 1.4), (x * 0.44, 0.8, 1.5), (0, 0.8, 1.51)], 0.045, dark, 18)
    beacon(kit, (0, 0.8, 1.54), 0.1)
    # Lamps, a grille, bumpers and the hook.
    for x in (-1, 1):
        lamp(kit, radius=0.13, matrix=on_skin(skin, x * 0.52, 0.72, lift=0.02))
        kit.add(kit.box((0.1, 0.05, 0.22), 0.02, 2), paint("#e2402f", 0.14, edges=0), at=(x * 0.62, 1.385, 0.62), tint=0.7)
    put(kit, spot((0, -1.4, 0.7)), kit.box((0.5, 0.05, 0.26), 0.05, 3), dark, tint=0.4)
    for i in range(4):
        put(kit, spot((0, -1.425, 0.61 + 0.06 * i)), kit.box((0.42, 0.03, 0.02), 0.008, 1), chrome, tint=0.6)
    put(kit, spot((0, -1.4, 0.38)), kit.box((1.64, 0.12, 0.2), 0.05, 3), dark, tint=0.5)
    put(kit, spot((0, 1.38, 0.38)), kit.box((1.64, 0.1, 0.2), 0.05, 3), dark, tint=0.5)
    hazard(kit, spot((0, -1.465, 0.38)), 1.3, 0.11, thick=0.02)
    hazard(kit, spot((0, 1.435, 0.38), (0, 0, 180)), 1.0, 0.11, thick=0.02)
    # A cap and a flask, left on the deck behind.
    put(kit, spot((0.3, 1.1, 0.98)), kit.rod(0.09, 0.24, 24, 0.03), paint("sky", 0.3), tint=0.5)
    put(kit, spot((0.3, 1.1, 1.13)), kit.rod(0.07, 0.08, 20, 0.02), paint("cream", 0.3), tint=0.6)
    case_at = spot((-0.26, 1.12, 0.92), (0, 0, 6))
    put(kit, case_at, kit.box((0.52, 0.34, 0.16), 0.05, 3), paint("barn red", 0.35, edges=0.5), tint=0.5)
    put(kit, case_at, kit.box((0.18, 0.05, 0.05), 0.02, 2), dark, (0, 0, 0.09), tint=0.5)
    resized(kit, 0.93)
