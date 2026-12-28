"""A long oak table laid for dinner, with a roast pie, a bowl of fruit, plates and glasses."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import ceramic, chrome, crumb, fruit_bowl, legs


def build(kit):
    oak, cream, steel = wood("oak", roughness=0.45), ceramic(), chrome()
    top = 1.36
    legs(kit, [(-1.95, -0.76), (1.95, -0.76), (-1.95, 0.76), (1.95, 0.76)], top - 0.12, wood("cream", painted=True), 0.17, 0.11)
    for i in range(4):
        kit.add(kit.box((4.6, 0.54, 0.15), 0.035, 3), oak, at=(0, -0.81 + 0.54 * i, top - 0.075), tint=0.42 + 0.09 * (i * 3 % 4))
    for y in (-0.78, 0.78):
        kit.add(kit.box((3.7, 0.09, 0.26), 0.02, 2), wood("cream", painted=True), at=(0, y, top - 0.27), tint=0.5)
    for x in (-1.96, 1.96):
        kit.add(kit.box((0.09, 1.36, 0.26), 0.02, 2), wood("cream", painted=True), at=(x, 0, top - 0.27), tint=0.5)
    # A runner hangs over both ends.
    red = plain("barn red", 0.85, 50.0, 0.001)
    kit.add(kit.box((4.62, 0.66, 0.025), 0.01, 1), red, at=(0, 0, top + 0.008), tint=0.55)
    for side in (-1, 1):
        kit.add(kit.box((0.03, 0.66, 0.42), 0.01, 1), red, at=(side * 2.315, 0, top - 0.19), tint=0.5)
        kit.add(kit.box((0.034, 0.66, 0.07), 0.01, 1), plain("cream", 0.85, 50.0, 0.001), at=(side * 2.317, 0, top - 0.33), tint=0.6)
    for y in (-0.24, 0.24):
        kit.add(kit.box((4.62, 0.06, 0.03), 0.01, 1), plain("cream", 0.85, 50.0, 0.001), at=(0, y, top + 0.01), tint=0.6)
    top += 0.02
    fruit_bowl(kit, (-1.3, 0, top), 0.36, ceramic("sky"))
    # A golden pie with a lattice.
    kit.add(kit.lathe([(0.0, 0.0), (0.36, 0.0), (0.4, 0.03), (0.5, 0.2), (0.52, 0.21), (0.48, 0.23), (0.0, 0.2)], 56, sharp=50), ceramic("barn red"), at=(0.1, 0, top), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.225), (0.46, 0.215)], 44), paint("#8c2438", 0.2, edges=0), at=(0.1, 0, top), tint=0.5)
    crust = crumb("#eec076", "#c07a33")
    for i in range(5):
        d = -0.32 + 0.16 * i
        long = 2 * math.sqrt(0.47**2 - d**2)
        kit.add(kit.box((0.075, long, 0.035), 0.014, 2), crust, at=(0.1 + d, 0, top + 0.238), mask=0.35, tint=0.6)
        kit.add(kit.box((long, 0.075, 0.035), 0.014, 2), crust, at=(0.1, d, top + 0.25), mask=0.35, tint=0.66)
    kit.add(kit.ring(0.475, 0.045, 56, 12), crust, at=(0.1, 0, top + 0.235), mask=0.4, tint=0.6)
    # Two candles.
    for x in (-0.68, 0.76):
        kit.add(kit.lathe([(0.0, 0.0), (0.13, 0.0), (0.14, 0.025), (0.05, 0.05), (0.04, 0.09), (0.07, 0.12), (0.07, 0.14), (0.0, 0.14)], 28, sharp=60), steel, at=(x, 0, top), tint=0.6)
        kit.add(kit.rod(0.04, 0.26, 18, 0.012), plain("cream", 0.5), at=(x, 0, top + 0.26), tint=0.7)
        kit.add(kit.lathe([(0.0, 0.0), (0.024, 0.02), (0.027, 0.045), (0.0, 0.1)], 14, sharp=180), paint("sunshine", 0.3, edges=0), at=(x, 0, top + 0.4), tint=0.7, density=0.7)
    # A loaf on a board.
    kit.add(kit.box((0.78, 0.48, 0.05), 0.02, 3), wood("dark oak"), at=(1.4, 0, top + 0.025), tint=0.6)
    kit.add(kit.ball((0.66, 0.34, 0.3), 36), crumb("#e9b766", "#b9713a"), at=(1.4, 0, top + 0.16), mask=0.7, tint=0.6)
    for i in range(4):
        kit.add(kit.ball((0.05, 0.24, 0.05), 12), crumb("#f6dca4", "#dca75c"), at=(1.2 + 0.13 * i, 0, top + 0.292 - 0.03 * abs(i - 1.5)), turn=(0, 0, 24), tint=0.7, density=0.7)
    # Four places: a plate, a fork, a knife and a glass.
    for side in (-1, 1):
        for i in range(2):
            x, y = -1.15 + 2.1 * i, side * 0.72
            colour = ("sky", "sunshine", "leaf")[(i + (side > 0)) % 3]
            kit.add(kit.lathe([(0.0, 0.02), (0.2, 0.0), (0.34, 0.05), (0.345, 0.065), (0.24, 0.036)], 48, sharp=50), ceramic(colour), at=(x, y, top), tint=0.55)
            kit.add(kit.lathe([(0.0, 0.03), (0.22, 0.03), (0.245, 0.037), (0.245, 0.015), (0.0, 0.015)], 40), cream, at=(x, y, top), tint=0.7)
            for way, tip in ((-1, True), (1, False)):
                kit.add(kit.box((0.035, 0.3, 0.018), 0.007, 2), steel, at=(x + way * 0.45, y - side * -0.06, top + 0.01), tint=0.6, density=0.8)
                kit.add(kit.box((0.085 if tip else 0.06, 0.17, 0.018), 0.008, 2), steel, at=(x + way * 0.45, y - side * 0.14, top + 0.01), tint=0.6, density=0.8)
            kit.add(kit.lathe([(0.0, 0.0), (0.075, 0.0), (0.095, 0.22), (0.082, 0.22), (0.075, 0.15), (0.0, 0.15)], 28, sharp=50), paint("#a9d8e6", 0.08, edges=0), at=(x + 0.52, y - side * 0.24, top), tint=0.6)
